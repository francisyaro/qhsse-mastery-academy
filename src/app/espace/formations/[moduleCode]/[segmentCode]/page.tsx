import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Clock } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { getModuleWithOutline, getSegmentDetail } from "@/features/reader/queries";
import { markSegmentReadAction, toggleBookmarkAction } from "@/features/reader/actions";
import { BLOOM_LABELS, computeCompletionPercent } from "@/features/reader/content-schema";
import { SegmentBlockRenderer } from "@/features/reader/components/block-renderer";
import { ReaderToolsPanel } from "@/features/reader/components/reader-tools";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Lecteur de cours" };

export default async function SegmentReaderPage({
  params,
}: {
  params: Promise<{ moduleCode: string; segmentCode: string }>;
}) {
  const ctx = await requireAuthenticatedUser();
  const { moduleCode, segmentCode } = await params;

  const outline = await getModuleWithOutline(moduleCode, ctx.userId);
  if (!outline) notFound();

  const detail = await getSegmentDetail(segmentCode, ctx.userId, outline.module.id);
  if (!detail) notFound();

  const seg = detail.segment;
  const currentIdx = outline.flatSegments.findIndex((s) => s.code === seg.code);
  const prevSeg = currentIdx > 0 ? outline.flatSegments[currentIdx - 1] : null;
  const nextSeg =
    currentIdx >= 0 && currentIdx < outline.flatSegments.length - 1
      ? outline.flatSegments[currentIdx + 1]
      : null;

  const isRead =
    outline.progressBySegmentId[seg.id] === "read" ||
    outline.progressBySegmentId[seg.id] === "mastered";
  const isBookmarked = outline.bookmarkedSegmentIds.includes(seg.id);

  const readCount = outline.flatSegments.filter(
    (s) =>
      outline.progressBySegmentId[s.id] === "read" ||
      outline.progressBySegmentId[s.id] === "mastered",
  ).length;
  const percent = computeCompletionPercent(readCount, outline.flatSegments.length);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link href="/espace/formations" className="hover:text-foreground hover:underline">
            Mes formations
          </Link>
          <span>/</span>
          <Link
            href={`/espace/formations/${outline.module.code}`}
            className="font-mono hover:text-foreground hover:underline"
          >
            {outline.module.code}
          </Link>
          <span>/</span>
          <span className="font-mono text-foreground">{seg.code}</span>
        </div>

        <div className="flex items-center gap-2">
          <form action={toggleBookmarkAction}>
            <input type="hidden" name="segmentId" value={seg.id} />
            <input type="hidden" name="isBookmarked" value={String(isBookmarked)} />
            <input type="hidden" name="moduleCode" value={outline.module.code} />
            <input type="hidden" name="segmentCode" value={seg.code} />
            <Button type="submit" variant={isBookmarked ? "default" : "outline"} size="sm">
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              {isBookmarked ? "Favori enregistré" : "Ajouter aux favoris"}
            </Button>
          </form>
        </div>
      </div>

      {/* Barre de progression du module */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {outline.module.title} — {readCount}/{outline.flatSegments.length} segments lus
          </span>
          <span className="font-medium text-foreground">{percent} %</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Sommaire latéral compact */}
        <aside className="xl:col-span-3">
          <details open className="rounded-lg border border-border bg-surface p-3">
            <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Sommaire du module
            </summary>
            <nav aria-label="Sommaire du module" className="mt-3 max-h-[65vh] space-y-3 overflow-y-auto pr-1">
              {outline.chapters.map((chap) => (
                <div key={chap.id} className="space-y-1">
                  <p className="text-xs font-semibold text-foreground">{chap.title}</p>
                  {chap.segments.map((s) => {
                    const active = s.code === seg.code;
                    const done =
                      outline.progressBySegmentId[s.id] === "read" ||
                      outline.progressBySegmentId[s.id] === "mastered";
                    return (
                      <Link
                        key={s.id}
                        href={`/espace/formations/${outline.module.code}/${s.code}`}
                        className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition-colors ${
                          active
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                        }`}
                      >
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            done ? "text-accent" : "text-border"
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{s.title}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </details>
        </aside>

        {/* Zone centrale de lecture confortable (~70 caractères) */}
        <article className="space-y-6 xl:col-span-6">
          <Card className="space-y-6 p-6 sm:p-8">
            <header className="space-y-3 border-b border-border pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">Bloom : {BLOOM_LABELS[seg.bloom_level]}</Badge>
                <Badge tone="neutral">
                  <Clock className="mr-1 h-3 w-3" aria-hidden="true" />
                  {seg.estimated_minutes} min
                </Badge>
                <Badge tone="neutral">Confiance {seg.confidence_level}</Badge>
                {isRead && <Badge tone="success">Lu</Badge>}
              </div>
              <h1 className="text-2xl font-bold tracking-tight">{seg.title}</h1>
              <p className="rounded-md bg-surface-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
                <strong className="text-foreground">Objectif du segment :</strong> {seg.objective}
              </p>
            </header>

            <SegmentBlockRenderer blocks={seg.blocks} />

            {seg.synthesis && (
              <section className="rounded-lg border border-primary/25 bg-primary/5 p-4 text-sm">
                <p className="font-semibold text-primary">Synthèse du segment</p>
                <p className="mt-1 leading-relaxed text-foreground/90">{seg.synthesis}</p>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <form action={markSegmentReadAction}>
                <input type="hidden" name="segmentId" value={seg.id} />
                <input type="hidden" name="moduleId" value={outline.module.id} />
                <input type="hidden" name="moduleCode" value={outline.module.code} />
                <input type="hidden" name="segmentCode" value={seg.code} />
                <Button type="submit" variant={isRead ? "outline" : "default"}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {isRead ? "Segment marqué comme lu" : "Marquer ce segment comme lu"}
                </Button>
              </form>
              <span className="text-xs text-muted-foreground">
                Évaluation de maîtrise disponible en V0.3
              </span>
            </div>
          </Card>

          <nav aria-label="Navigation entre segments" className="flex items-center justify-between gap-3">
            {prevSeg ? (
              <Link
                href={`/espace/formations/${outline.module.code}/${prevSeg.code}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Précédent
              </Link>
            ) : (
              <span />
            )}
            {nextSeg ? (
              <Link
                href={`/espace/formations/${outline.module.code}/${nextSeg.code}`}
                className={buttonVariants({ size: "sm" })}
              >
                Segment suivant
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href={`/espace/formations/${outline.module.code}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Retour au sommaire du module
              </Link>
            )}
          </nav>
        </article>

        {/* Outils latéraux : notes, glossaire, bibliographie */}
        <aside className="xl:col-span-3">
          <ReaderToolsPanel
            segmentId={seg.id}
            moduleCode={outline.module.code}
            segmentCode={seg.code}
            initialNote={detail.noteContent}
            glossary={detail.glossary}
            references={outline.references}
            resources={outline.resources}
          />
        </aside>
      </div>
    </div>
  );
}
