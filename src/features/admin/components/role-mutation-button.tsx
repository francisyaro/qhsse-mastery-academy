"use client";

import * as React from "react";
import { mutateUserRoleAction } from "@/features/admin/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

const initialState: ActionResult = {};

export function RoleMutationButton({
  userId,
  role,
  hasRole,
  disabled,
}: {
  userId: string;
  role: "admin" | "super_admin";
  hasRole: boolean;
  disabled?: boolean;
}) {
  const [state, action, pending] = React.useActionState(mutateUserRoleAction, initialState);

  return (
    <form action={action} className="inline-flex items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="role" value={role} />
      <input type="hidden" name="operation" value={hasRole ? "revoke" : "grant"} />
      <Button type="submit" size="sm" variant={hasRole ? "outline" : "default"} disabled={pending || disabled}>
        {hasRole ? `Retirer ${role}` : `Attribuer ${role}`}
      </Button>
      {state.error && <span className="text-xs text-danger">{state.error}</span>}
    </form>
  );
}
