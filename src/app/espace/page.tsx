import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { listLearnerEnrollments } from "@/features/catalog/queries";
import { estimateStudyWeeks } from "@/features/onboarding/schemas";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function EspaceDashboardPage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const [{ data: prefs }, enrollments, { count: bookmarksCount }] = await Promise.all([
    supabase
      .from("learner_preferences")
      .select("weekly_hours, total_plan_hours, goals, interest_domains, target_qualifications, target_date")
      .eq("user_id", ctx.userId)
      .maybeSingle(),
    listLearnerEnrollments(ctx.userId),
    supabase.from("bookmarks").select("segment_id", { count: "exact", head: true }).eq("user_id", ctx.userId),
  ]);

  const weekly = Number(prefs?.weekly_hours ?? 0);
  const total = Number(prefs?.total_plan_hours ?? 2400);
  const weeks = estimateStudyWeeks(total, weekly);
  const name = ctx.profile?.display_name || ctx.profile?.full_name || ctx.email;
  const totalReadSegments = enrollments.reduce((acc, e) => acc + e.readSegments, 0);
  const latest = enrollments[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bonjour, {name}</h1>
          <p className="text-sm text-muted-foreground">
            Votre espace d&apos;autoformation QHSSE — version V0.2.
          </p>
        </div>
        <Badge tone="success">3 modules publiés</Badge>
      </div>

      {latest ? (
        <Card className="flex flex-wrap items-center justify-between gap-4 border-primary/30 bg-primary/5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Reprendre là où vous vous êtes arrêté
            </p>
            <p className="text-base font-semibold">
              {latest.moduleCode} — {latest.moduleTitle}
            </p>
            <p className="text-xs text-muted-foreground">
              {latest.readSegments} / {latest.totalSegments} segments lus ({latest.percent} %)
            </p>
          </div>
          <Link
            href={
              latest.lastSegmentCode
                ? `/espace/formations/${latest.moduleCode}/${latest.lastSegmentCode}`
                : `/espace/formations/${latest.moduleCode}`
            }
            className={buttonVariants()}
          >
            Reprendre la lecture
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Card>
      ) : (
        <Alert tone="info" className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong>Trois modules du Niveau 1 sont disponibles.</strong> Inscrivez-vous au premier
            module pour démarrer votre parcours.
          </div>
          <Link href="/espace/formations" className={buttonVariants({ size: "sm" })}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Explorer mes formations
          </Link>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Modules suivis
          </p>
          <p className="text-2xl font-bold">{enrollments.length}</p>
          <p className="text-xs text-muted-foreground">Sur 3 modules publiés</p>
        </Card>

        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Segments lus
          </p>
          <p className="text-2xl font-bold">{totalReadSegments}</p>
          <p className="text-xs text-muted-foreground">Évaluations de maîtrise en V0.3</p>
        </Card>

        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Favoris
          </p>
          <p className="text-2xl font-bold">{bookmarksCount ?? 0}</p>
          <p className="text-xs text-muted-foreground">Segments enregistrés</p>
        </Card>

        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Rythme cible
          </p>
          <p className="text-2xl font-bold">{weekly > 0 ? `${weekly} h/sem.` : "—"}</p>
          <p className="text-xs text-muted-foreground">
            {weeks > 0 ? `~${weeks} sem. pour ${total} h` : "À définir"}
          </p>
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
        </Card>
      )}
    </div>
  );
}
