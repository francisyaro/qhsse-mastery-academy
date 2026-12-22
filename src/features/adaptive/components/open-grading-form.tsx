"use client";

import * as React from "react";
import { submitOpenGradingAction } from "@/features/adaptive/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/primitives";

const initialState: ActionResult = {};

export function OpenGradingForm({ rubricId }: { rubricId: string }) {
  const [state, action, pending] = React.useActionState(submitOpenGradingAction, initialState);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="rubricId" value={rubricId} />
      <textarea
        name="submittedText"
        rows={5}
        required
        minLength={20}
        placeholder="Rédigez votre réponse argumentée (20 caractères minimum)..."
        className="w-full rounded-md border border-border bg-background p-3 text-sm text-foreground"
      />
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Analyse selon la grille..." : "Soumettre ma réponse ouverte"}
      </Button>
    </form>
  );
}
