import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  OnboardingForm,
  type InitialPreferences,
} from "@/features/onboarding/components/onboarding-form";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Parcours d'accueil" };

export default async function AccueilOnboardingPage() {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });
  const supabase = await createClient();

  const { data } = await supabase
    .from("learner_preferences")
    .select(
      "academic_level, professional_experience_years, prior_knowledge, goals, interest_domains, weekly_hours, preferred_language, target_qualifications, target_date, total_plan_hours",
    )
    .eq("user_id", ctx.userId)
    .maybeSingle<InitialPreferences>();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Parcours d&apos;accueil</h1>
        <p className="text-sm text-muted-foreground">
          Renseignez votre profil d&apos;apprentissage pour préparer votre planification personnelle.
          Ces paramètres restent modifiables à tout moment.
        </p>
      </div>
      <Card>
        <OnboardingForm initial={data} />
      </Card>
    </div>
  );
}
