import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { listLearnerResults } from "@/features/assessment/queries";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Mes résultats" };

export default async function ResultatsPage() {
  const ctx = await requireAuthenticatedUser();
  const stats = await listLearnerResults(ctx.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mes résultats</h1>
        <p className="text-sm text-muted-foreground">
          Statistiques individuelles et historique complet de vos tentatives corrigées côté serveur.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Tentatives soumises</p>
          <p className="text-2xl font-bold">{stats.totalSubmitted}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Évaluations réussies</p>
          <p className="text-2xl font-bold">{stats.passedCount}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Score moyen</p>
          <p className="text-2xl font-bold">
            {stats.averagePercent !== null ? `${stats.averagePercent} %` : "—"}
          </p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Segments maîtrisés</p>
          <p className="text-2xl font-bold">{stats.masteredSegments}</p>
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Historique des évaluations</h2>
          <Link href="/espace/formations" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Accéder aux modules
          </Link>
        </div>

        {stats.history.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Vous n&apos;avez encore passé aucune évaluation. Ouvrez un module (`QHSSE-101`,
            `QHSSE-102` ou `QHSSE-103`) pour lancer une évaluation de segment ou l&apos;examen final.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4">Évaluation</th>
                  <th className="py-2 pr-4">Tentative</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Score</th>
                  <th className="py-2 pr-4">Résultat</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats.history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-mono text-xs text-primary">{h.module_code}</p>
                      <p className="font-medium text-foreground">{h.assessment_title}</p>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs">#{h.attempt_number}</td>
                    <td className="py-2.5 pr-4 text-xs text-muted-foreground">
                      {formatDate(h.submitted_at ?? h.started_at)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs">
                      {h.score_ratio !== null ? `${Math.round(h.score_ratio * 100)} %` : "—"}
                    </td>
                    <td className="py-2.5 pr-4">
                      {h.status === "submitted" ? (
                        <Badge tone={h.passed ? "success" : "danger"}>
                          {h.passed ? (
                            <>
                              <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                              Réussi
                            </>
                          ) : (
                            "Remédiation"
                          )}
                        </Badge>
                      ) : (
                        <Badge tone="warning">{h.status}</Badge>
                      )}
                    </td>
                    <td className="py-2.5">
                      <Link
                        href={`/espace/evaluations/${h.assessment_code}/tentative/${h.id}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {h.status === "submitted" ? "Correction" : "Reprendre"}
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
