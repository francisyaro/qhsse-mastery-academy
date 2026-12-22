"use client";

import * as React from "react";
import { updateModuleStatusAction } from "@/features/admin/content-actions";
import { CONTENT_STATUS_LABELS } from "@/features/reader/content-schema";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/primitives";

const initialState: ActionResult = {};

const STATUSES = Object.keys(CONTENT_STATUS_LABELS);

export function ModuleStatusControl({
  moduleId,
  currentStatus,
}: {
  moduleId: string;
  currentStatus: string;
}) {
  const [state, action, pending] = React.useActionState(updateModuleStatusAction, initialState);

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="moduleId" value={moduleId} />
      <input type="hidden" name="fromStatus" value={currentStatus} />
      <Select name="toStatus" defaultValue={currentStatus} className="h-8 w-36 text-xs">
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {CONTENT_STATUS_LABELS[s]}
          </option>
        ))}
      </Select>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>
        {pending ? "..." : "Appliquer"}
      </Button>
      {state.success && <span className="text-xs text-accent">{state.success}</span>}
      {state.error && <span className="text-xs text-danger">{state.error}</span>}
    </form>
  );
}
