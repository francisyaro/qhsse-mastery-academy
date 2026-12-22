import type { Metadata } from "next";
import Link from "next/link";
import { Award, CheckCircle2, Compass } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  getLearnerCompetencyPassport,
  listLearnerCertificatesAndEligibility,
} from "@/features/certificates/queries";
import { listLearnerResults } from "@/features/assessment/queries";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Passeport de compétences" };

const NATURE_META = {
  knowledge: { label: "Théorie", tone: "primary" as const },
  simulated_skill: { label: "Compétence simulée", tone: "warning" as const },
  field_required: { label: "Pratique terrain requise", tone: "neutral" as const },
};

export default async function PasseportPage() {
  const ctx = await requireAuthenticatedUser();
  const [competencies, certData, results] = await Promise.all([
    getLearnerCompetencyPassport(ctx.userId),
    listLearnerCertificatesAndEligibility(ctx.userId),
    listLearnerResults(ctx.userId),
  ]);

  const validatedCount = competencies.filter((c) => c.status === "validated").length;
  const evaluableCount = competencies.filter((c) => c.nature !== "field_required").length;
  const gaps = competencies.filter(
    (c) => c.nature !== "field_required" && c.status !== "validated",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Passeport de compétences</h1>
          <p className="text-sm text-muted-foreground">
            Portefeuille numérique consolidant vos compétences démontrées, lacunes identifiées et
            certificats internes.
          </p>
        </div>
        <Link href="/espace/certificats" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <Award className="h-4 w-4" aria-hidden="true" />
          Mes certificats ({certData.certificates.length})
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Compétences validées</p>
          <p className="text-2xl font-bold">
            {validatedCount} / {evaluableCount}
          </p>
          <p className="text-xs text-muted-foreground">Hors pratique terrain</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">À renforcer</p>
          <p className="text-2xl font-bold">{gaps.length}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Certificats actifs</p>
          <p className="text-2xl font-bold">
            {certData.certificates.filter((c) => c.status === "active").length}
          </p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Score moyen</p>
          <p className="text-2xl font-bold">
            {results.averagePercent !== null ? `${results.averagePercent} %` : "—"}
          </p>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Cartographie des compétences</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {competencies.map((comp) => {
            const nat = NATURE_META[comp.nature as keyof typeof NATURE_META] ?? NATURE_META.knowledge;
            const pct = Math.round(comp.masteryRatio * 100);
            return (
              <Card key={comp.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-xs font-semibold text-primary">{comp.code}</span>
                    <Badge tone={nat.tone}>{nat.label}</Badge>
                    {comp.is_critical && <Badge tone="danger">Critique</Badge>}
                  </div>
                  {comp.status === "validated" ? (
                    <Badge tone="success">
                      <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                      Validée
                    </Badge>
                  ) : comp.nature === "field_required" ? (
                    <Badge tone="neutral">Terrain requis</Badge>
                  ) : (
                    <Badge tone="warning">{pct} %</Badge>
                  )}
                </div>
                <p className="text-sm font-medium text-foreground">{comp.title}</p>
                <div className="space-y-1">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{comp.domain}</span>
                    {comp.moduleCode && (
                      <Link
                        href={`/espace/formations/${comp.moduleCode}`}
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <Compass className="h-3 w-3" aria-hidden="true" />
                        {comp.moduleCode}
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
