import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, BookOpen, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getAttemptView } from "@/features/assessment/queries";
import { startAssessmentAction } from "@/features/assessment/actions";
import { AttemptRunner } from "@/features/assessment/components/attempt-runner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Alert, Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Tentative d'évaluation" };

export default async function AssessmentAttemptPage({
  params,
}: {
  params: Promise<{ assessmentCode: string; attemptId: string }>;
}) {
  const ctx = await requireAuthenticatedUser();
  const { assessmentCode, attemptId } = await params;
  const view = await getAttemptView(attemptId, ctx.userId);

  if (!view || view.assessment.code !== assessmentCode) notFound();

  const { attempt, assessment, moduleCode, questions, gradedAnswers } = view;
  const pct = attempt.score_ratio !== null ? Math.round(attempt.score_ratio * 100) : 0;
  const thresholdPct = Math.round(assessment.pass_threshold * 100);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href={`/espace/formations/${moduleCode}`} className="font-mono hover:underline">
          {moduleCode}
        </Link>
        <span>/</span>
        <Link href={`/espace/evaluations/${assessment.code}`} className="font-mono hover:underline">
          {assessment.code}
        </Link>
        <span>/</span>
        <span>Tentative #{attempt.attempt_number}</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{assessment.title}</h1>
        <p className="text-xs text-muted-foreground">
          Tentative #{attempt.attempt_number} · Seuil interne de réussite : {thresholdPct} %
        </p>
      </div>

      {attempt.status === "in_progress" ? (
        <AttemptRunner
          attemptId={attempt.id}
          assessmentCode={assessment.code}
          expiresAt={attempt.expires_at}
          questions={questions}
        />
      ) : attempt.status === "expired" ? (
        <Alert tone="warning">
          Cette tentative a expiré. Vous pouvez en démarrer une nouvelle depuis la page de
          l&apos;évaluation.
        </Alert>
      ) : (
        <div className="space-y-6">
          {/* Résumé du résultat */}
          <Card
            className={`space-y-4 ${
              attempt.passed ? "border-accent/40 bg-accent/5" : "border-danger/40 bg-danger/5"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {attempt.passed ? (
                  <CheckCircle2 className="h-6 w-6 text-accent" aria-hidden="true" />
                ) : (
                  <XCircle className="h-6 w-6 text-danger" aria-hidden="true" />
                )}
                <div>
                  <h2 className="text-lg font-bold">
                    {attempt.passed
                      ? "Évaluation réussie !"
                      : "Seuil non atteint — remédiation recommandée"}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Score calculé côté serveur :{" "}
                    <strong className="text-foreground">
                      {pct} % ({attempt.score_raw} / {attempt.score_max} pts)
                    </strong>{" "}
                    · Seuil requis : {thresholdPct} %
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {!attempt.passed && (
                  <form action={startAssessmentAction}>
                    <input type="hidden" name="assessmentId" value={assessment.id} />
                    <input type="hidden" name="assessmentCode" value={assessment.code} />
                    <Button type="submit" size="sm">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Nouvelle tentative (questions renouvelées)
                    </Button>
                  </form>
                )}
                <Link
                  href={`/espace/formations/${moduleCode}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Retour au module
                </Link>
              </div>
            </div>
          </Card>

          {/* Plan de remédiation en cas d'échec */}
          {!attempt.passed && attempt.remediation_plan.length > 0 && (
            <Card className="space-y-3 border-warning/40 bg-warning/5">
              <div className="flex items-center gap-2 font-semibold text-warning">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Plan de remédiation ciblé</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Les objectifs suivants nécessitent une révision avant votre prochaine tentative :
              </p>
              <div className="space-y-2">
                {attempt.remediation_plan.map((item, i) => (
                  <div
                    key={`${item.objective_code}-${i}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface p-3 text-sm"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary">
                        {item.objective_code}
                      </span>
                      <p className="text-xs text-foreground">
                        {item.segment_title ?? "Réviser le chapitre associé"} ({item.failed_count}{" "}
                        erreur{item.failed_count > 1 ? "s" : ""})
                      </p>
                    </div>
                    {item.segment_code && (
                      <Link
                        href={`/espace/formations/${moduleCode}/${item.segment_code}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Revoir le segment
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Correction détaillée question par question */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Correction argumentée</h2>
            {gradedAnswers.map((ans, idx) => (
              <Card key={ans.questionVersionId} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={ans.isCorrect ? "success" : "danger"}>
                      {ans.isCorrect ? "Exact" : "Incorrect"} ({ans.pointsAwarded}/{ans.pointsMax} pt)
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      Q{idx + 1} · {ans.objectiveCode}
                    </span>
                  </div>
                  {ans.sourceCode && (
                    <span className="font-mono text-xs text-muted-foreground">
                      Source : {ans.sourceCode}
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium text-foreground">{ans.prompt}</p>

                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-md border border-border bg-background p-2.5">
                    <p className="font-semibold text-muted-foreground">Votre réponse</p>
                    <p className="mt-1 font-mono text-foreground">
                      {JSON.stringify(ans.submittedAnswer)}
                    </p>
                  </div>
                  <div className="rounded-md border border-accent/30 bg-accent/5 p-2.5">
                    <p className="font-semibold text-accent">Réponse de référence</p>
                    <p className="mt-1 font-mono text-foreground">
                      {JSON.stringify(ans.referenceAnswer)}
                    </p>
                  </div>
                </div>

                <p className="rounded-md bg-surface-muted/60 p-3 text-xs leading-relaxed text-foreground/90">
                  <strong>Justification :</strong> {ans.explanation}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
