"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

export interface SimulationFeedbackItem {
  step_order: number;
  prompt: string;
  chosen: string;
  best_option_id: string;
  is_correct: boolean;
  rationale: string;
}

export interface SimulationSubmitResult {
  error?: string;
  attemptId?: string;
  scoreRatio?: number;
  passed?: boolean;
  feedback?: SimulationFeedbackItem[];
}

const submitSimulationSchema = z.object({
  simulationId: z.string().uuid("Identifiant de simulation invalide."),
  decisionsJson: z.string().min(2),
});

export async function submitSimulationAction(
  _prev: SimulationSubmitResult,
  formData: FormData,
): Promise<SimulationSubmitResult> {
  await requireAuthenticatedUser();
  const parsed = submitSimulationSchema.safeParse({
    simulationId: formData.get("simulationId"),
    decisionsJson: formData.get("decisionsJson"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données de simulation invalides." };
  }

  let decisions: Record<string, string>;
  try {
    decisions = JSON.parse(parsed.data.decisionsJson) as Record<string, string>;
  } catch {
    return { error: "Format de décisions invalide." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_simulation_attempt", {
    p_simulation_id: parsed.data.simulationId,
    p_decisions: decisions,
  });

  if (error || !data) {
    return { error: "Impossible d'évaluer cette simulation pour le moment." };
  }

  const payload = data as {
    attempt_id: string;
    score_ratio: number;
    passed: boolean;
    feedback: SimulationFeedbackItem[];
  };

  revalidatePath("/espace/laboratoire");
  return {
    attemptId: payload.attempt_id,
    scoreRatio: Number(payload.score_ratio),
    passed: Boolean(payload.passed),
    feedback: payload.feedback ?? [],
  };
}

const saveProjectSchema = z.object({
  projectType: z.enum(["applied_research", "virtual_company_mission"]),
  title: z.string().trim().min(3, "Titre requis (3 caractères min.).").max(180),
  problemStatement: z.string().trim().min(10, "Formulez la problématique (10 caractères min.).").max(4000),
  objectives: z.string().trim().min(5, "Précisez vos objectifs.").max(3000),
  methodology: z.string().trim().min(5, "Décrivez la méthodologie.").max(4000),
  simulatedDataNotes: z.string().trim().max(4000).default(""),
  analysisAndResults: z.string().trim().max(5000).default(""),
  conclusions: z.string().trim().max(4000).default(""),
  status: z.enum(["draft", "submitted"]).default("draft"),
});

export async function saveProjectAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser();
  const parsed = saveProjectSchema.safeParse({
    projectType: formData.get("projectType"),
    title: formData.get("title"),
    problemStatement: formData.get("problemStatement"),
    objectives: formData.get("objectives"),
    methodology: formData.get("methodology"),
    simulatedDataNotes: formData.get("simulatedDataNotes") || "",
    analysisAndResults: formData.get("analysisAndResults") || "",
    conclusions: formData.get("conclusions") || "",
    status: formData.get("status") || "draft",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Formulaire de projet incomplet." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("professional_projects").insert({
    user_id: ctx.userId,
    project_type: parsed.data.projectType,
    title: parsed.data.title,
    problem_statement: parsed.data.problemStatement,
    objectives: parsed.data.objectives,
    methodology: parsed.data.methodology,
    simulated_data_notes: parsed.data.simulatedDataNotes,
    analysis_and_results: parsed.data.analysisAndResults,
    conclusions: parsed.data.conclusions,
    status: parsed.data.status,
  });

  if (error) return { error: "Impossible d'enregistrer ce projet." };

  revalidatePath("/espace/recherche");
  revalidatePath("/espace/entreprise-virtuelle");
  return {
    success:
      parsed.data.status === "submitted"
        ? "Rapport enregistré et soumis dans votre portefeuille (données simulées identifiées)."
        : "Brouillon enregistré dans votre espace de recherche.",
  };
}

export async function deleteProjectAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("professional_projects").delete().eq("id", id).eq("user_id", ctx.userId);
  revalidatePath("/espace/recherche");
}
