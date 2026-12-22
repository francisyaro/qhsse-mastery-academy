"use client";

import * as React from "react";
import { revokeCertificateAction } from "@/features/certificates/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/primitives";

const initialState: ActionResult = {};

export function RevokeCertificateForm({ certificateId }: { certificateId: string }) {
  const [state, action, pending] = React.useActionState(revokeCertificateAction, initialState);

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="certificateId" value={certificateId} />
      <Input
        name="reason"
        type="text"
        required
        minLength={5}
        placeholder="Motif de révocation..."
        className="h-8 w-52 text-xs"
      />
      <Button type="submit" size="sm" variant="danger" disabled={pending}>
        {pending ? "..." : "Révoquer"}
      </Button>
      {state.error && <span className="text-xs text-danger">{state.error}</span>}
      {state.success && <span className="text-xs text-accent">{state.success}</span>}
    </form>
  );
}
