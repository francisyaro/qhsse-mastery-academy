"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

const startSchema = z.object({
  assessmentId: z.string().uuid(),
  assessmentCode: z.string().min(1),
});

const submitSchema = z.object({
  attemptId: z.string().uuid(),
  assessmentCode: z.string().min(1),
  answersJson: z.string().min(2),
});

export async function startAssessmentAction(formData: FormData): Promise<void> {
  await requireAuthenticatedUser();
  const parsed = startSchema.safeParse({
    assessmentId: formData.get("assessmentId"),
    assessmentCode: formData.get("assessmentCode"),
  });

  if (!parsed.success) redirect("/espace/formations");

  const supabase = await createClient();
  const { data: attemptId, error } = await supabase.rpc("start_assessment_attempt", {
    p_assessment_id: parsed.data.assessmentId,
  });

  if (error || !attemptId) {
    redirect(`/espace/evaluations/${parsed.data.assessmentCode}?erreur=demarrage`);
  }

  redirect(`/espace/evaluations/${parsed.data.assessmentCode}/tentative/${attemptId}`);
}

export async function submitAssessmentAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const parsed = submitSchema.safeParse({
    attemptId: formData.get("attemptId"),
    assessmentCode: formData.get("assessmentCode"),
    answersJson: formData.get("answersJson"),
  });

  if (!parsed.success) {
    return { error: "Données de soumission invalides." };
  }

  let answersObj: Record<string, unknown>;
  try {
    answersObj = JSON.parse(parsed.data.answersJson) as Record<string, unknown>;
  } catch {
    return { error: "Format de réponses invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_assessment_attempt", {
    p_attempt_id: parsed.data.attemptId,
    p_answers: answersObj,
  });

  if (error) {
    return { error: `Soumission refusée : ${error.message}` };
  }

  revalidatePath("/espace/resultats");
  revalidatePath(`/espace/evaluations/${parsed.data.assessmentCode}`);
  revalidatePath(
    `/espace/evaluations/${parsed.data.assessmentCode}/tentative/${parsed.data.attemptId}`,
  );
  redirect(`/espace/evaluations/${parsed.data.assessmentCode}/tentative/${parsed.data.attemptId}`);
}
