"use client";

import * as React from "react";
import { ExternalLink, MessageSquare, Sparkles } from "lucide-react";
import { askTutorAction, type TutorActionState } from "@/features/adaptive/actions";
import { Button } from "@/components/ui/button";
import { Alert, Badge, Card, Label, Select } from "@/components/ui/primitives";

const initialState: TutorActionState = {};

export function TutorClient() {
  const [state, action, pending] = React.useActionState(askTutorAction, initialState);

  return (
    <div className="space-y-6">
      <Card>
        <form action={action} className="space-y-4">
          <div className="max-w-xs">
            <Label htmlFor="moduleCode">Contexte du module (optionnel)</Label>
            <Select id="moduleCode" name="moduleCode" defaultValue="" className="mt-1">
              <option value="">Toute la bibliothèque vérifiée</option>
              <option value="QHSSE-101">QHSSE-101 — Introduction au QHSSE</option>
              <option value="QHSSE-102">QHSSE-102 — Dangers, risques &amp; prévention</option>
              <option value="QHSSE-103">QHSSE-103 — Fondamentaux SST</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="question">Votre question pédagogique</Label>
            <textarea
              id="question"
              name="question"
              rows={3}
              required
              placeholder="Ex. : Quelle est la différence entre un danger et un risque ? Comment appliquer la hiérarchie NIOSH ?"
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm text-foreground"
            />
          </div>

          {state.error && <Alert tone="danger">{state.error}</Alert>}

          <Button type="submit" disabled={pending}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {pending ? "Recherche dans les sources vérifiées..." : "Interroger le tuteur QHSSE"}
          </Button>
        </form>
      </Card>

      {state.reply && (
        <Card className="space-y-4 border-primary/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-semibold text-primary">
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Réponse du tuteur</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge tone={state.reply.grounded ? "success" : "warning"}>
                {state.reply.grounded ? "Sourcé (RAG vérifié)" : "Documentation insuffisante"}
              </Badge>
              <Badge tone="neutral">{state.reply.provider}</Badge>
              {state.reply.cached && <Badge tone="primary">Cache</Badge>}
            </div>
          </div>

          <div className="whitespace-pre-line text-sm leading-relaxed text-foreground">
            {state.reply.answer}
          </div>

          <div className="rounded-md border border-primary/20 bg-primary/5 p-3 text-xs">
            <strong className="text-primary">Question socratique :</strong>{" "}
            <span className="text-foreground">{state.reply.socraticQuestion}</span>
          </div>

          {state.reply.citedSources.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Sources vérifiées utilisées
              </p>
              <ul className="space-y-1 text-xs">
                {state.reply.citedSources.map((s, i) => (
                  <li key={`${s.code}-${i}`}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <span className="font-mono font-semibold">{s.code}</span> — {s.title} ({s.issuer})
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
