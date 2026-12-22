import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { OpenGradingForm } from "@/features/adaptive/components/open-grading-form";
import { formatDate } from "@/lib/utils";
import { Alert, Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Exercices rédactionnels (réponses ouvertes)" };

export default async function ExercicesOuvertsPage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const [{ data: rubrics }, { data: results }] = await Promise.all([
    supabase
      .from("grading_rubrics")
      .select("id, code, title, prompt, criteria, reference_answer, min_confidence")
      .eq("status", "published")
      .order("code"),
    supabase
      .from("grading_results")
      .select(
        "id, rubric_id, score_ratio, confidence_score, criteria_feedback, general_feedback, status, provider, created_at",
      )
      .eq("user_id", ctx.userId)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const latestByRubric = new Map<string, (typeof results extends (infer T)[] | null ? T : never)>();
  for (const r of results ?? []) {
    if (!latestByRubric.has(r.rubric_id)) latestByRubric.set(r.rubric_id, r);
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Exercices rédactionnels (réponses ouvertes)</h1>
        <p className="text-sm text-muted-foreground">
          Correction structurée par grille de critères explicites et mesure du niveau de confiance.
          Une correction de faible confiance ne valide jamais automatiquement une compétence.
        </p>
      </div>

      <Alert tone="warning">
        <strong>Garde-fou d&apos;intégrité :</strong> lorsque le niveau de confiance est inférieur au
        seuil requis (75 %), la tentative est marquée « révision / évaluation alternative recommandée »
        et ne déclenche aucune certification automatique.
      </Alert>

      <div className="space-y-6">
        {(rubrics ?? []).map((rub) => {
          const criteria = (rub.criteria ?? []) as { id: string; label: string; weight: number }[];
          const last = latestByRubric.get(rub.id);
          return (
            <Card key={rub.id} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-primary">{rub.code}</span>
                <Badge tone="neutral">
                  Confiance min. : {Math.round(Number(rub.min_confidence) * 100)} %
                </Badge>
              </div>
              <h2 className="text-lg font-semibold">{rub.title}</h2>
              <p className="text-sm leading-relaxed text-foreground">{rub.prompt}</p>

              <div className="rounded-md bg-surface-muted/60 p-3 text-xs">
                <p className="font-semibold text-foreground">Critères de la grille :</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
                  {criteria.map((c) => (
                    <li key={c.id}>
                      {c.label} ({Math.round(c.weight * 100)} %)
                    </li>
                  ))}
                </ul>
              </div>

              <OpenGradingForm rubricId={rub.id} />

              {last && (
                <div className="space-y-3 rounded-md border border-border bg-background p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      Dernière soumission ({formatDate(last.created_at)})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone="primary">
                        Score : {Math.round(Number(last.score_ratio) * 100)} %
                      </Badge>
                      <Badge tone={last.status === "accepted" ? "success" : "warning"}>
                        Confiance : {Math.round(Number(last.confidence_score) * 100)} % (
                        {last.status === "accepted" ? "Acceptée" : "Confiance insuffisante"})
                      </Badge>
                    </div>
                  </div>
                  <p className="text-muted-foreground">{last.general_feedback}</p>
                  <details className="rounded border border-border p-2.5">
                    <summary className="cursor-pointer font-medium text-primary">
                      Voir la réponse de référence
                    </summary>
                    <p className="mt-2 leading-relaxed text-muted-foreground">
                      {rub.reference_answer}
                    </p>
                  </details>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
