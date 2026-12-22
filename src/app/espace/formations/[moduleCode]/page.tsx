import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Bookmark, CheckCircle2, Clock, ExternalLink, FileCheck2 } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getModuleWithOutline } from "@/features/reader/queries";
import { listAssessmentsForModule } from "@/features/assessment/queries";
import { enrollInModuleAction } from "@/features/catalog/actions";
import { BLOOM_LABELS, computeCompletionPercent } from "@/features/reader/content-schema";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Module" };

const NATURE_LABELS = {
  knowledge: { label: "Théorie", tone: "primary" as const },
  simulated_skill: { label: "Compétence simulée", tone: "warning" as const },
  field_required: { label: "Pratique terrain requise", tone: "neutral" as const },
};

export default async function ModuleOverviewPage({
  params,
}: {
  params: Promise<{ moduleCode: string }>;
}) {
  const ctx = await requireAuthenticatedUser();
  const { moduleCode } = await params;
  const data = await getModuleWithOutline(moduleCode, ctx.userId);

  if (!data) notFound();

  const assessments = await listAssessmentsForModule(data.module.id, ctx.userId);

  const totalSegments = data.flatSegments.length;
  const readSegments = data.flatSegments.filter(
    (s) =>
      data.progressBySegmentId[s.id] === "read" || data.progressBySegmentId[s.id] === "mastered",
  ).length;
  const percent = computeCompletionPercent(readSegments, totalSegments);
  const bookmarkSet = new Set(data.bookmarkedSegmentIds);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/espace/formations" className="hover:text-foreground hover:underline">
          Mes formations
        </Link>
        <span>/</span>
        <span className="font-mono text-foreground">{data.module.code}</span>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{data.module.code}</Badge>
              <Badge tone="success">v{data.module.version}</Badge>
              <Badge tone="neutral">Confiance documentaire {data.module.confidence_level}</Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{data.module.title}</h1>
            <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
              {data.module.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {data.enrolled && data.lastSegmentCode ? (
              <Link
                href={`/espace/formations/${data.module.code}/${data.lastSegmentCode}`}
                className={buttonVariants()}
              >
                {readSegments > 0 ? "Reprendre la lecture" : "Commencer le module"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <form action={enrollInModuleAction}>
                <input type="hidden" name="moduleId" value={data.module.id} />
                <input type="hidden" name="moduleCode" value={data.module.code} />
                <Button type="submit">S&apos;inscrire et démarrer</Button>
              </form>
            )}
          </div>
        </div>

        <div className="space-y-1 pt-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              Avancement de lecture : {readSegments} / {totalSegments} segments ({percent} %)
            </span>
            <span>Durée estimative : {data.module.estimated_hours} h</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </Card>

      {assessments.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Évaluations du module (correction côté serveur)</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {assessments.map((a) => (
              <Card key={a.id} className="flex flex-col justify-between gap-3 p-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={a.scope === "module" ? "primary" : "neutral"}>
                      {a.scope === "module" ? "Examen final" : "Évaluation segment"}
                    </Badge>
                    <Badge tone={a.passed ? "success" : "warning"}>
                      {a.passed
                        ? `Validé (${Math.round((a.bestScoreRatio ?? 0) * 100)} %)`
                        : a.attemptsCount > 0
                          ? `Meilleur score : ${Math.round((a.bestScoreRatio ?? 0) * 100)} %`
                          : `Seuil interne : ${Math.round(a.pass_threshold * 100)} %`}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold">{a.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {a.question_count} questions
                    {a.time_limit_minutes ? ` · ${a.time_limit_minutes} min` : ""}
                  </p>
                </div>
                <div>
                  <Link
                    href={`/espace/evaluations/${a.code}`}
                    className={buttonVariants({ variant: a.passed ? "outline" : "default", size: "sm" })}
                  >
                    <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {a.passed ? "Voir mes résultats" : "Passer l'évaluation"}
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-semibold">Programme du module ({data.chapters.length} chapitres)</h2>
          <div className="space-y-3">
            {data.chapters.map((chap) => (
              <Card key={chap.id} className="space-y-3 p-4">
                <div>
                  <h3 className="font-semibold text-foreground">{chap.title}</h3>
                  <p className="text-xs text-muted-foreground">{chap.summary}</p>
                </div>
                <div className="divide-y divide-border">
                  {chap.segments.map((seg) => {
                    const status = data.progressBySegmentId[seg.id];
                    const isRead = status === "read" || status === "mastered";
                    return (
                      <Link
                        key={seg.id}
                        href={`/espace/formations/${data.module.code}/${seg.code}`}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-primary"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              isRead ? "text-accent" : "text-border"
                            }`}
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium">{seg.title}</span>
                          {bookmarkSet.has(seg.id) && (
                            <Bookmark className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                          <span>Bloom : {BLOOM_LABELS[seg.bloom_level]}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {seg.estimated_minutes} min
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="space-y-3 p-4">
            <h2 className="text-sm font-semibold">Objectifs pédagogiques</h2>
            <ul className="space-y-2 text-xs text-muted-foreground">
              {data.module.learning_objectives.map((obj) => (
                <li key={obj.code} className="space-y-0.5">
                  <span className="font-mono text-[11px] font-semibold text-primary">
                    {obj.code} · {BLOOM_LABELS[obj.bloomLevel]}
                  </span>
                  <p>{obj.text}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3 p-4">
            <h2 className="text-sm font-semibold">Compétences visées</h2>
            <div className="space-y-2 text-xs">
              {data.module.expected_competencies.map((comp) => {
                const nat = NATURE_LABELS[comp.nature];
                return (
                  <div key={comp.code} className="space-y-1 rounded-md border border-border p-2.5">
                    <Badge tone={nat.tone}>{nat.label}</Badge>
                    <p className="text-foreground">{comp.label}</p>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="space-y-3 p-4">
            <h2 className="text-sm font-semibold">Bibliographie vérifiable</h2>
            <ul className="space-y-2 text-xs">
              {data.references.map((ref) => (
                <li key={ref.id} className="space-y-0.5">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    {ref.code} — {ref.title}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <p className="text-muted-foreground">{ref.issuer}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
