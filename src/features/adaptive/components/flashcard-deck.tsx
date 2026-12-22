"use client";

import * as React from "react";
import { reviewFlashcardAction } from "@/features/adaptive/actions";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

export interface FlashcardView {
  id: string;
  code: string;
  front: string;
  back: string;
  sourceCode: string | null;
  intervalDays: number;
  repetitions: number;
  isDue: boolean;
}

const RATINGS = [
  { q: 1, label: "Oublié (1 j)", variant: "danger" as const },
  { q: 3, label: "Difficile", variant: "outline" as const },
  { q: 4, label: "Bien", variant: "outline" as const },
  { q: 5, label: "Facile", variant: "default" as const },
];

export function FlashcardDeck({ cards }: { cards: FlashcardView[] }) {
  const [revealedIds, setRevealedIds] = React.useState<Record<string, boolean>>({});

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => {
        const revealed = Boolean(revealedIds[card.id]);
        return (
          <Card key={card.id} className="flex flex-col justify-between gap-4 p-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-primary">{card.code}</span>
                <Badge tone={card.isDue ? "warning" : "success"}>
                  {card.isDue ? "À réviser" : `Prochaine dans ${card.intervalDays} j`}
                </Badge>
              </div>
              <p className="text-sm font-semibold leading-relaxed text-foreground">{card.front}</p>
              {revealed ? (
                <div className="rounded-md border border-accent/30 bg-accent/5 p-3 text-sm text-foreground">
                  <p>{card.back}</p>
                  {card.sourceCode && (
                    <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                      Source : {card.sourceCode}
                    </p>
                  )}
                </div>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setRevealedIds((p) => ({ ...p, [card.id]: true }))}
                >
                  Afficher la réponse
                </Button>
              )}
            </div>

            {revealed && (
              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-xs text-muted-foreground">
                  Évaluez votre mémorisation (algorithme SM-2) :
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {RATINGS.map((r) => (
                    <form key={r.q} action={reviewFlashcardAction}>
                      <input type="hidden" name="flashcardId" value={card.id} />
                      <input type="hidden" name="quality" value={r.q} />
                      <Button type="submit" size="sm" variant={r.variant}>
                        {r.label}
                      </Button>
                    </form>
                  ))}
                </div>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
