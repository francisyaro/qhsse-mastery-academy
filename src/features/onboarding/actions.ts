"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { onboardingSchema } from "./schemas";
import type { ActionResult } from "@/features/auth/actions";

function readLines(raw: FormDataEntryValue | null): string[] {
  if (!raw) return [];
  return String(raw)
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function saveOnboardingAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });

  const parsed = onboardingSchema.safeParse({
    academicLevel: formData.get("academicLevel"),
    professionalExperienceYears: formData.get("professionalExperienceYears"),
    priorKnowledge: readLines(formData.get("priorKnowledge")),
    goals: readLines(formData.get("goals")),
    interestDomains: formData.getAll("interestDomains").map(String),
    weeklyHours: formData.get("weeklyHours"),
    preferredLanguage: formData.get("preferredLanguage") ?? "fr",
    targetQualifications: formData.getAll("targetQualifications").map(String),
    targetDate: formData.get("targetDate") ? String(formData.get("targetDate")) : "",
    totalPlanHours: formData.get("totalPlanHours") || 2400,
  });

  if (!parsed.success) {
    return {
      error: "Veuillez compléter les informations demandées.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const { error: prefError } = await supabase.from("learner_preferences").upsert({
    user_id: ctx.userId,
    academic_level: data.academicLevel,
    professional_experience_years: data.professionalExperienceYears,
    prior_knowledge: data.priorKnowledge,
    goals: data.goals,
    interest_domains: data.interestDomains,
    weekly_hours: data.weeklyHours,
    preferred_language: data.preferredLanguage,
    target_qualifications: data.targetQualifications,
    target_date: data.targetDate,
    total_plan_hours: data.totalPlanHours,
  });

  if (prefError) {
    return { error: "Impossible d'enregistrer vos préférences. Réessayez." };
  }

  await supabase
    .from("profiles")
    .update({
      locale: data.preferredLanguage,
      onboarding_completed_at: ctx.profile?.onboarding_completed_at ?? new Date().toISOString(),
    })
    .eq("id", ctx.userId);

  await supabase.rpc("log_audit_event", {
    p_action: "onboarding.completed",
    p_target_type: "user",
    p_target_id: ctx.userId,
  });

  revalidatePath("/espace");
  revalidatePath("/espace/profil");
  redirect("/espace");
}
