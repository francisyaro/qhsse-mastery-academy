"use client";

import * as React from "react";
import { BookOpen, ExternalLink, FileText, Library } from "lucide-react";
import { saveLearnerNoteAction } from "@/features/reader/actions";
import type { ActionResult } from "@/features/auth/actions";
import type {
  GlossaryItem,
  ResourceItem,
  SourceReferenceItem,
} from "@/features/reader/queries";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

const initialState: ActionResult = {};

export function ReaderToolsPanel({
  segmentId,
  moduleCode,
  segmentCode,
  initialNote,
  glossary,
  references,
  resources,
}: {
  segmentId: string;
  moduleCode: string;
  segmentCode: string;
  initialNote: string;
  glossary: GlossaryItem[];
  references: SourceReferenceItem[];
  resources: ResourceItem[];
}) {
  const [tab, setTab] = React.useState<"notes" | "glossary" | "sources">("notes");
  const [query, setQuery] = React.useState("");
  const [state, action, pending] = React.useActionState(saveLearnerNoteAction, initialState);

  const filteredGlossary = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        (g.english_term && g.english_term.toLowerCase().includes(q)) ||
        g.definition.toLowerCase().includes(q),
    );
  }, [glossary, query]);

  return (
    <Card className="space-y-4 p-4">
      <div className="flex flex-wrap gap-1 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setTab("notes")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
            tab === "notes"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-surface-muted"
          }`}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          Mes notes
        </button>
        <button
          type="button"
          onClick={() => setTab("glossary")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
            tab === "glossary"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-surface-muted"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Glossaire ({glossary.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("sources")}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
            tab === "sources"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-surface-muted"
          }`}
        >
          <Library className="h-3.5 w-3.5" aria-hidden="true" />
          Sources ({references.length})
        </button>
      </div>

      {tab === "notes" && (
        <form action={action} className="space-y-3">
          <input type="hidden" name="segmentId" value={segmentId} />
          <input type="hidden" name="moduleCode" value={moduleCode} />
          <input type="hidden" name="segmentCode" value={segmentCode} />
          <label htmlFor="learner-note" className="block text-xs font-medium text-muted-foreground">
            Notes personnelles sur ce segment (privées, enregistrées en base)
          </label>
          <textarea
            id="learner-note"
            name="content"
            rows={7}
            defaultValue={initialNote}
            placeholder="Notez vos questions, exemples de votre secteur ou points à réviser..."
            className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground"
          />
          <div className="flex items-center justify-between gap-2">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? "Enregistrement..." : "Enregistrer mes notes"}
            </Button>
            {state.success && <span className="text-xs text-accent">{state.success}</span>}
            {state.error && <span className="text-xs text-danger">{state.error}</span>}
          </div>
        </form>
      )}

      {tab === "glossary" && (
        <div className="space-y-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un terme (FR ou EN)..."
            className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs text-foreground"
          />
          <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
            {filteredGlossary.map((g) => (
              <div key={g.id} className="rounded-md border border-border bg-background p-3 text-xs">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <p className="font-semibold text-foreground">{g.term}</p>
                  {g.english_term && (
                    <span className="italic text-muted-foreground">{g.english_term}</span>
                  )}
                </div>
                <p className="mt-1 leading-relaxed text-muted-foreground">{g.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "sources" && (
        <div className="space-y-4 text-xs">
          <div className="space-y-2">
            <p className="font-semibold text-foreground">Références documentaires du module</p>
            {references.map((ref) => (
              <div key={ref.id} className="rounded-md border border-border bg-background p-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-mono font-semibold text-primary">{ref.code}</span>
                  <Badge tone="success">Confiance {ref.confidence_level}</Badge>
                </div>
                <p className="font-medium text-foreground">{ref.title}</p>
                <p className="text-muted-foreground">
                  {ref.issuer}
                  {ref.published_year ? ` (${ref.published_year})` : ""}
                </p>
                <p className="text-[11px] text-muted-foreground">{ref.license_note}</p>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  Consulter la source
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>

          {resources.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="font-semibold text-foreground">Ressources complémentaires</p>
              {resources.map((res) => (
                <div key={res.id} className="rounded-md border border-border bg-background p-3 space-y-1">
                  <p className="font-medium text-foreground">{res.title}</p>
                  <p className="text-muted-foreground">{res.description}</p>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    Ouvrir ({res.issuer})
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
