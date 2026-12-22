import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Clock, FileCheck2 } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { listLearnerEnrollments, listPublishedModules } from "@/features/catalog/queries";
import { listLevelTransversalExams } from "@/features/assessment/queries";
import { enrollInModuleAction } from "@/features/catalog/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Mes formations" };

export default async function FormationsPage() {
  const ctx = await requireAuthenticatedUser();
  const [modules, enrollments, levelExams] = await Promise.all([
    listPublishedModules(),
    listLearnerEnrollments(ctx.userId),
    listLevelTransversalExams(ctx.userId),
  ]);

  const enrollmentByModuleId = new Map(enrollments.map((e) => [e.moduleId, e]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mes formations</h1>
        <p className="text-sm text-muted-foreground">
          Inscrivez-vous aux modules disponibles, suivez votre avancement et reprenez votre lecture
          exactement là où vous vous êtes arrêté.
        </p>
      </div>

      {enrollments.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">En cours d&apos;étude</h2>
          <div className="grid gap-4">
            {enrollments.map((enr) => {
              const resumeHref = enr.lastSegmentCode
                ? `/espace/formations/${enr.moduleCode}/${enr.lastSegmentCode}`
                : `/espace/formations/${enr.moduleCode}`;
              return (
                <Card key={enr.moduleId} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary">
                        {enr.moduleCode}
                      </span>
                      <h3 className="text-base font-semibold">{enr.moduleTitle}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/espace/formations/${enr.moduleCode}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Sommaire
                      </Link>
                      <Link href={resumeHref} className={buttonVariants({ size: "sm" })}>
                        Reprendre la lecture
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>
                        {enr.readSegments} / {enr.totalSegments} segments lus
                      </span>
                      <span className="font-medium text-foreground">{enr.percent} %</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${enr.percent}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {levelExams.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">
            Examens semestriels et Examen final — Niveau 1
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            {levelExams.map((ex) => (
              <Card key={ex.id} className="flex flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={ex.scope === "level" ? "primary" : "neutral"}>
                      {ex.scope === "level" ? "Examen final Niveau 1" : "Examen semestriel"}
                    </Badge>
                    <Badge tone={ex.passed ? "success" : "warning"}>
                      {ex.passed
                        ? `Validé (${Math.round((ex.bestScoreRatio ?? 0) * 100)} %)`
                        : "Seuil 80 %"}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold">{ex.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {ex.question_count} questions · {ex.time_limit_minutes} min
                  </p>
                </div>
                <Link
                  href={`/espace/evaluations/${ex.code}`}
                  className={buttonVariants({
                    variant: ex.passed ? "outline" : "default",
                    size: "sm",
                  })}
                >
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {ex.passed ? "Voir mes résultats" : "Passer l'examen"}
                </Link>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          Parcours Niveau 1 complet — 2 semestres, 6 UE ({modules.length} modules)
        </h2>
        <div className="grid gap-4">
          {modules.map((mod) => {
            const enr = enrollmentByModuleId.get(mod.id);
            return (
              <Card key={mod.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {mod.code}
                      </span>
                      <Badge tone="success">Publié · v{mod.version}</Badge>
                      <Badge tone="neutral">Confiance {mod.confidence_level}</Badge>
                      {enr && (
                        <Badge tone="primary">
                          <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                          Inscrit ({enr.percent} %)
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold">{mod.title}</h3>
                  </div>

                  {enr ? (
                    <Link
                      href={`/espace/formations/${mod.code}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      Accéder au module
                    </Link>
                  ) : (
                    <form action={enrollInModuleAction}>
                      <input type="hidden" name="moduleId" value={mod.id} />
                      <input type="hidden" name="moduleCode" value={mod.code} />
                      <Button type="submit" size="sm">
                        S&apos;inscrire et démarrer
                      </Button>
                    </form>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{mod.summary}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {mod.estimated_hours} h estimées
                  </span>
                  <span>{mod.learning_objectives.length} objectifs pédagogiques</span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
