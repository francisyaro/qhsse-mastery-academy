"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth/session";
import { runOpenAnswerGrading, runSocraticTutor } from "@/lib/ai/router";
import type { RubricCriterion, TutorResponse } from "@/lib/ai/types";
import { computeNextSm2 } from "./sm2";
import type { ActionResult } from "@/features/auth/actions";

export interface TutorActionState {
  error?: string;
  reply?: TutorResponse;
  lastQuestion?: string;
}

const tutorSchema = z.object({
  question: z.string().trim().min(4, "Posez une question d'au moins 4 caractères.").max(1500),
  moduleCode: z.string().optional(),
});

export async function askTutorAction(
  _prev: TutorActionState,
  formData: FormData,
): Promise<TutorActionState> {
  const ctx = await requireAuthenticatedUser();
  const parsed = tutorSchema.safeParse({
    question: formData.get("question"),
    moduleCode: formData.get("moduleCode") ? String(formData.get("moduleCode")) : undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Question invalide." };
  }

  const supabase = await createClient();
  const { data: prefs } = await supabase
    .from("learner_preferences")
    .select("academic_level")
    .eq("user_id", ctx.userId)
    .maybeSingle();

  const reply = await runSocraticTutor({
    userId: ctx.userId,
    question: parsed.data.question,
    moduleCode: parsed.data.moduleCode || null,
    learnerLevel: prefs?.academic_level ?? null,
  });

  // Sauvegarder dans l'historique privé de l'utilisateur
  const { data: conv } = await supabase
    .from("ai_conversations")
    .insert({
      user_id: ctx.userId,
      title: parsed.data.question.slice(0, 80),
    })
    .select("id")
    .single();

  if (conv?.id) {
    await supabase.from("ai_messages").insert([
      {
        conversation_id: conv.id,
        role: "user",
        content: parsed.data.question,
        provider: reply.provider,
        model: reply.model,
      },
      {
        conversation_id: conv.id,
        role: "assistant",
        content: `${reply.answer}\n\nQuestion de réflexion : ${reply.socraticQuestion}`,
        cited_sources: reply.citedSources,
        provider: reply.provider,
        model: reply.model,
      },
    ]);
  }

  return { reply, lastQuestion: parsed.data.question };
}

const openGradeSchema = z.object({
  rubricId: z.string().uuid(),
  submittedText: z.string().trim().min(20, "Rédigez au moins 20 caractères.").max(6000),
});

export async function submitOpenGradingAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser();
  const parsed = openGradeSchema.safeParse({
    rubricId: formData.get("rubricId"),
    submittedText: formData.get("submittedText"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Réponse invalide." };
  }

  const supabase = await createClient();
  const { data: rubric } = await supabase
    .from("grading_rubrics")
    .select("id, criteria, min_confidence")
    .eq("id", parsed.data.rubricId)
    .maybeSingle();

  if (!rubric) return { error: "Grille introuvable." };

  const output = await runOpenAnswerGrading({
    userId: ctx.userId,
    submittedText: parsed.data.submittedText,
    criteria: (rubric.criteria ?? []) as RubricCriterion[],
    minConfidence: Number(rubric.min_confidence ?? 0.75),
  });

  const { error } = await supabase.from("grading_results").insert({
    user_id: ctx.userId,
    rubric_id: rubric.id,
    submitted_text: parsed.data.submittedText,
    score_ratio: output.scoreRatio,
    confidence_score: output.confidenceScore,
    criteria_feedback: output.criteriaFeedback,
    general_feedback: output.generalFeedback,
    status: output.status,
    provider: output.provider,
    second_pass_used: output.secondPassUsed,
  });

  if (error) return { error: "Impossible d'enregistrer l'évaluation ouverte." };

  revalidatePath("/espace/exercices-ouverts");
  return {
    success: `Correction enregistrée (${Math.round(output.scoreRatio * 100)} % — confiance ${Math.round(output.confidenceScore * 100)} %).`,
  };
}

const reviewCardSchema = z.object({
  flashcardId: z.string().uuid(),
  quality: z.coerce.number().int().min(0).max(5),
});

export async function reviewFlashcardAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const parsed = reviewCardSchema.safeParse({
    flashcardId: formData.get("flashcardId"),
    quality: formData.get("quality"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("revision_schedules")
    .select("ease_factor, interval_days, repetitions")
    .eq("user_id", ctx.userId)
    .eq("flashcard_id", parsed.data.flashcardId)
    .maybeSingle();

  const next = computeNextSm2(
    existing
      ? {
          easeFactor: Number(existing.ease_factor),
          intervalDays: existing.interval_days,
          repetitions: existing.repetitions,
        }
      : { easeFactor: 2.5, intervalDays: 0, repetitions: 0 },
    parsed.data.quality,
  );

  const nextReview = new Date(Date.now() + next.intervalDays * 24 * 60 * 60 * 1000).toISOString();

  await supabase.from("revision_schedules").upsert(
    {
      user_id: ctx.userId,
      flashcard_id: parsed.data.flashcardId,
      ease_factor: next.easeFactor,
      interval_days: next.intervalDays,
      repetitions: next.repetitions,
      last_quality: parsed.data.quality,
      next_review_at: nextReview,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,flashcard_id" },
  );

  revalidatePath("/espace/revisions");
}

const aiSettingsSchema = z.object({
  aiEnabled: z.boolean(),
  preferredProvider: z.enum([
    "openai",
    "gemini",
    "anthropic",
    "openai_compatible",
    "local_fallback",
  ]),
  dailyRequestsPerUser: z.coerce.number().int().min(1).max(500),
  monthlyBudgetUsd: z.coerce.number().min(0).max(10000),
});

export async function updateAiSettingsAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdminUser();
  const parsed = aiSettingsSchema.safeParse({
    aiEnabled: formData.get("aiEnabled") === "on",
    preferredProvider: formData.get("preferredProvider"),
    dailyRequestsPerUser: formData.get("dailyRequestsPerUser"),
    monthlyBudgetUsd: formData.get("monthlyBudgetUsd"),
  });

  if (!parsed.success) return { error: "Paramètres IA invalides." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_provider_settings")
    .update({
      ai_enabled: parsed.data.aiEnabled,
      preferred_provider: parsed.data.preferredProvider,
      daily_requests_per_user: parsed.data.dailyRequestsPerUser,
      monthly_budget_usd: parsed.data.monthlyBudgetUsd,
      updated_at: new Date().toISOString(),
    })
    .eq("id", "default");

  if (error) return { error: "Mise à jour refusée." };

  revalidatePath("/admin/ia");
  return { success: "Paramètres IA enregistrés." };
}
