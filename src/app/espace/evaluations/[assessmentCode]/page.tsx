import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, FileCheck2, Play } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getAssessmentWithHistory } from "@/features/assessment/queries";
import { startAssessmentAction } from "@/features/assessment/actions";
import { formatDate } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Évaluation" };

export default async function AssessmentLandingPage({
  params,
}: {
  params: Promise<{ assessmentCode: string }>;
}) {
  const ctx = await requireAuthenticatedUser();
  const { assessmentCode } = await params;
  const data = await getAssessmentWithHistory(assessmentCode, ctx.userId);

  if (!data) notFound();

  const { assessment, moduleCode, moduleTitle, attempts, activeAttemptId } = data;
  const thresholdPct = Math.round(assessment.pass_threshold * 100);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/espace/formations" className="hover:text-foreground hover:underline">
          Mes formations
        </Link>
        <span>/</span>
        <Link
          href={`/espace/formations/${moduleCode}`}
          className="font-mono hover:text-foreground hover:underline"
        >
          {moduleCode}
        </Link>
        <span>/</span>
        <span className="font-mono text-foreground">{assessment.code}</span>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{assessment.scope === "module" ? "Examen de module" : "Évaluation de segment"}</Badge>
          <Badge tone="neutral">{assessment.question_count} questions</Badge>
          {assessment.time_limit_minutes && (
            <Badge tone="neutral">
              <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
              {assessment.time_limit_minutes} min
            </Badge>
          )}
          <Badge tone="warning">Seuil interne : {thresholdPct} %</Badge>
        </div>

        <h1 className="text-2xl font-bold tracking-tight">{assessment.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{assessment.description}</p>
        <p className="text-xs text-muted-foreground">
          Module : <strong className="text-foreground">{moduleTitle}</strong> · Seuil configurable
          interne (non officiel). Les bonnes réponses ne sont jamais transmises au navigateur avant la
          soumission.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {activeAttemptId ? (
            <Link
              href={`/espace/evaluations/${assessment.code}/tentative/${activeAttemptId}`}
              className={buttonVariants()}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Reprendre ma tentative en cours
            </Link>
          ) : (
            <form action={startAssessmentAction}>
              <input type="hidden" name="assessmentId" value={assessment.id} />
              <input type="hidden" name="assessmentCode" value={assessment.code} />
              <Button type="submit">
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                {attempts.length > 0 ? "Démarrer une nouvelle tentative" : "Démarrer l'évaluation"}
              </Button>
            </form>
          )}
          <Link
            href={`/espace/formations/${moduleCode}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Retour au module
          </Link>
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Historique de vos tentatives</h2>
        {attempts.length === 0 ? (
          <Alert tone="info">Aucune tentative enregistrée pour cette évaluation.</Alert>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Tentative</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Statut</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2">Détail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">#{a.attempt_number}</td>
                    <td className="py-2.5 pr-4 text-xs text-muted-foreground">
                      {formatDate(a.submitted_at ?? a.started_at)}
                    </td>
                    <td className="py-2.5 pr-4">
                      {a.status === "submitted" ? (
                        <Badge tone={a.passed ? "success" : "danger"}>
                          {a.passed ? (
                            <>
                              <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                              Réussi
                            </>
                          ) : (
                            "À retravailler"
                          )}
                        </Badge>
                      ) : (
                        <Badge tone="warning">{a.status}</Badge>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs">
                      {a.score_ratio !== null
                        ? `${Math.round(Number(a.score_ratio) * 100)} % (${a.score_raw}/${a.score_max})`
                        : "—"}
                    </td>
                    <td className="py-2.5">
                      <Link
                        href={`/espace/evaluations/${assessment.code}/tentative/${a.id}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {a.status === "submitted" ? "Voir la correction" : "Continuer"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
