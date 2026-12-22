import { AlertTriangle, BookMarked, Briefcase, Scale, Wrench } from "lucide-react";
import type { ContentBlock } from "@/features/reader/content-schema";

const CALLOUT_META = {
  key_takeaway: {
    icon: BookMarked,
    style: "border-primary/30 bg-primary/5",
    labelClass: "text-primary",
  },
  warning: {
    icon: AlertTriangle,
    style: "border-warning/40 bg-warning/5",
    labelClass: "text-warning",
  },
  regulation: {
    icon: Scale,
    style: "border-border bg-surface-muted/70",
    labelClass: "text-foreground",
  },
  field_example: {
    icon: Briefcase,
    style: "border-accent/35 bg-accent/5",
    labelClass: "text-accent",
  },
} as const;

export function SegmentBlockRenderer({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-6 font-serif text-[17px] leading-[1.7] text-foreground">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading":
            return block.level === 2 ? (
              <h2 key={idx} className="pt-2 font-sans text-xl font-semibold tracking-tight">
                {block.text}
              </h2>
            ) : (
              <h3 key={idx} className="pt-1 font-sans text-lg font-semibold">
                {block.text}
              </h3>
            );

          case "paragraph":
            return (
              <p key={idx} className="text-foreground/95">
                {block.text}
              </p>
            );

          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={idx}
                className={
                  block.ordered
                    ? "list-decimal space-y-2 pl-6 text-foreground/95"
                    : "list-disc space-y-2 pl-6 text-foreground/95"
                }
              >
                {block.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ListTag>
            );
          }

          case "callout": {
            const meta = CALLOUT_META[block.kind];
            const Icon = meta.icon;
            return (
              <div key={idx} className={`rounded-lg border p-4 font-sans text-sm ${meta.style}`}>
                <div className={`mb-1.5 flex items-center gap-2 font-semibold ${meta.labelClass}`}>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{block.title}</span>
                </div>
                <p className="leading-relaxed text-foreground/90">{block.text}</p>
              </div>
            );
          }

          case "table":
            return (
              <div key={idx} className="overflow-x-auto rounded-lg border border-border font-sans">
                {block.caption && (
                  <div className="border-b border-border bg-surface-muted/60 px-4 py-2 text-xs font-semibold text-muted-foreground">
                    {block.caption}
                  </div>
                )}
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      {block.headers.map((h, i) => (
                        <th key={i} className="px-4 py-2.5">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-surface">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-4 py-2.5 align-top text-foreground/90">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "formula":
            return (
              <div key={idx} className="rounded-lg border border-border bg-surface-muted/60 p-4 font-sans">
                <p className="font-mono text-sm font-semibold text-primary">{block.expression}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">{block.explanation}</p>
              </div>
            );

          case "exercise":
            return (
              <div key={idx} className="rounded-lg border border-primary/30 bg-surface p-5 font-sans">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{block.title}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground">{block.prompt}</p>
                <details className="mt-3 rounded-md border border-border bg-surface-muted/50 p-3 text-sm">
                  <summary className="cursor-pointer font-medium text-primary">
                    Voir les éléments de correction
                  </summary>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{block.guidance}</p>
                </details>
              </div>
            );
        }
      })}
    </div>
  );
}
