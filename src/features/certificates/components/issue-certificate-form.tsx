"use client";

import * as React from "react";
import { Award } from "lucide-react";
import { issueModuleCertificateAction } from "@/features/certificates/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

const initialState: ActionResult = {};

export function IssueCertificateForm({
  moduleId,
  alreadyIssued,
}: {
  moduleId: string;
  alreadyIssued: boolean;
}) {
  const [state, action, pending] = React.useActionState(issueModuleCertificateAction, initialState);

  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="moduleId" value={moduleId} />
      <label className="flex items-center gap-2 text-xs text-muted-foreground">
        <input type="checkbox" name="showNamePublicly" className="h-3.5 w-3.5" />
        <span>Autoriser l&apos;affichage de mon nom sur la page publique de vérification</span>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          <Award className="h-3.5 w-3.5" aria-hidden="true" />
          {pending
            ? "Émission..."
            : alreadyIssued
              ? "Mettre à jour la visibilité"
              : "Générer mon certificat interne"}
        </Button>
        {state.success && <span className="text-xs text-accent">{state.success}</span>}
        {state.error && <span className="text-xs text-danger">{state.error}</span>}
      </div>
    </form>
  );
}
