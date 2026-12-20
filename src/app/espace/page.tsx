import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { estimateStudyWeeks } from "@/features/onboarding/schemas";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function EspaceDashboardPage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: prefs } = await supabase
    .from("learner_preferences")
    .select("weekly_hours, total_plan_hours, goals, interest_domains, target_qualifications, target_date")
    .eq("user_id", ctx.userId)
    .maybeSingle();

  const weekly = Number(prefs?.weekly_hours ?? 0);
  const total = Number(prefs?.total_plan_hours ?? 2400);
  const weeks = estimateStudyWeeks(total, weekly);
  const name = ctx.profile?.display_name || ctx.profile?.full_name || ctx.email;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bonjour, {name}</h1>
          <p className="text-sm text-muted-foreground">
            Votre espace d&apos;autoformation QHSSE — version V0.1.
          </p>
        </div>
        <Badge tone="primary">Compte vérifié</Badge>
      </div>

      <Alert tone="info">
        <strong>État de la plateforme (V0.1) :</strong> l&apos;authentification, votre profil et votre
        planification indicative sont actifs. Les trois premiers modules académiques arriveront en{" "}
        <strong>V0.2</strong>, les évaluations en <strong>V0.3</strong> et les certificats internes en{" "}
        <strong>V0.4</strong>.
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Disponibilité déclarée
          </p>
          <p className="text-2xl font-bold">{weekly > 0 ? `${weekly} h / sem.` : "—"}</p>
          <p className="text-xs text-muted-foreground">Modifiable dans vos paramètres</p>
        </Card>

        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Parcours indicatif
          </p>
          <p className="text-2xl font-bold">{total} h</p>
          <p className="text-xs text-muted-foreground">
            {weeks > 0 ? `Environ ${weeks} semaines à ce rythme` : "À définir"}
          </p>
        </Card>

        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Modules validés
          </p>
          <p className="text-2xl font-bold">0</p>
          <p className="text-xs text-muted-foreground">Catalogue ouvert à partir de V0.2</p>
        </Card>
      </div>

      {prefs && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Vos objectifs enregistrés</h2>
            <Link href="/espace/accueil" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Modifier mes préférences
            </Link>
          </div>
          {prefs.goals && prefs.goals.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {prefs.goals.map((g: string) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          )}
          {prefs.interest_domains && prefs.interest_domains.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {prefs.interest_domains.map((d: string) => (
                <Badge key={d} tone="neutral">
                  {d}
                </Badge>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
