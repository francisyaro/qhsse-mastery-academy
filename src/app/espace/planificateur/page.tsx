import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Compass } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { computePersonalStudyPlan } from "@/features/adaptive/planner";
import { getLearnerCompetencyPassport } from "@/features/certificates/queries";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Planificateur personnalisé" };

export default async function PlanificateurPage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const [{ data: prefs }, { count: readSegments }, competencies] = await Promise.all([
    supabase
      .from("learner_preferences")
      .select("weekly_hours, total_plan_hours, target_date, target_qualifications")
      .eq("user_id", ctx.userId)
      .maybeSingle(),
    supabase
      .from("learner_progress")
      .select("id", { count: "exact", head: true })
      .eq("user_id", ctx.userId)
      .in("status", ["read", "mastered"]),
    getLearnerCompetencyPassport(ctx.userId),
  ]);

  const totalPlanHours = Number(prefs?.total_plan_hours ?? 2400);
  const weeklyHours = Number(prefs?.weekly_hours ?? 38);
  const completedHours = Number(((readSegments ?? 0) * 0.25).toFixed(1));

  const plan = computePersonalStudyPlan({
    totalPlanHours,
    completedHours,
    weeklyHours,
    studyDaysPerWeek: weeklyHours >= 30 ? 6 : 5,
  });

  const gaps = competencies.filter(
    (c) => c.nature !== "field_required" && c.status !== "validated",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planificateur personnalisé</h1>
          <p className="text-sm text-muted-foreground">
            Calcul automatique de votre charge hebdomadaire, de vos objectifs quotidiens et de vos
            périodes de consolidation (entièrement configurable, jusqu&apos;à 38 h/semaine et 2 400 h).
          </p>
        </div>
        <Link href="/espace/accueil" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Calendar className="h-4 w-4" aria-hidden="true" />
          Ajuster mon rythme
        </Link>
      </div>

      <Alert tone="info">
        <strong>Principe de maîtrise :</strong> le volume horaire est indicatif et ne constitue pas
        une équivalence universitaire. La progression n&apos;est jamais accélérée artificiellement au
        détriment de la maîtrise des compétences (seuil interne 80 %).
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Charge hebdomadaire</p>
          <p className="text-2xl font-bold">{weeklyHours} h / sem.</p>
          <p className="text-xs text-muted-foreground">
            {plan.weeklyNewLearningHours} h cours · {plan.weeklyRevisionHours} h révisions (20 %)
          </p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Objectif quotidien</p>
          <p className="text-2xl font-bold">{plan.dailyTargetHours} h / jour</p>
          <p className="text-xs text-muted-foreground">Sur {weeklyHours >= 30 ? 6 : 5} jours/sem.</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Heures restantes</p>
          <p className="text-2xl font-bold">{plan.remainingHours} h</p>
          <p className="text-xs text-muted-foreground">Sur {totalPlanHours} h indicatives</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Horizon estimé</p>
          <p className="text-2xl font-bold">{plan.totalWeeksWithConsolidation} sem.</p>
          <p className="text-xs text-muted-foreground">
            Inclut {plan.consolidationWeeks} sem. de consolidation (fin ~{plan.estimatedCompletionDate})
          </p>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Recommandations adaptatives prioritaires</h2>
        </div>
        {gaps.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Toutes les compétences actuellement évaluables sont validées. Continuez vos révisions
            espacées SM-2 pour maintenir la rétention.
          </p>
        ) : (
          <div className="space-y-2">
            {gaps.slice(0, 5).map((g) => (
              <div
                key={g.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background p-3 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">{g.code}</span>
                    <Badge tone="warning">Maîtrise : {Math.round(g.masteryRatio * 100)} %</Badge>
                  </div>
                  <p className="text-xs text-foreground">{g.title}</p>
                </div>
                {g.moduleCode && (
                  <Link
                    href={`/espace/formations/${g.moduleCode}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Travailler {g.moduleCode}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
