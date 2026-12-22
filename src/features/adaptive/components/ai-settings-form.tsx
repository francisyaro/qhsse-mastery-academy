"use client";

import * as React from "react";
import { updateAiSettingsAction } from "@/features/adaptive/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Input, Label, Select } from "@/components/ui/primitives";

const initialState: ActionResult = {};

export function AiSettingsForm({
  aiEnabled,
  preferredProvider,
  dailyRequestsPerUser,
  monthlyBudgetUsd,
}: {
  aiEnabled: boolean;
  preferredProvider: string;
  dailyRequestsPerUser: number;
  monthlyBudgetUsd: number;
}) {
  const [state, action, pending] = React.useActionState(updateAiSettingsAction, initialState);

  return (
    <form action={action} className="space-y-4 max-w-xl">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="aiEnabled" defaultChecked={aiEnabled} className="h-4 w-4" />
        <span>Activer les appels vers un fournisseur IA externe (si clé API configurée)</span>
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="preferredProvider">Fournisseur</Label>
          <Select
            id="preferredProvider"
            name="preferredProvider"
            defaultValue={preferredProvider}
            className="mt-1"
          >
            <option value="local_fallback">Mode secours local (0 €)</option>
            <option value="openai">OpenAI</option>
            <option value="gemini">Google Gemini</option>
            <option value="anthropic">Anthropic Claude</option>
            <option value="openai_compatible">Open-source (OpenAI-compatible)</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="dailyRequestsPerUser">Quota / utilisateur / 24h</Label>
          <Input
            id="dailyRequestsPerUser"
            name="dailyRequestsPerUser"
            type="number"
            min={1}
            max={500}
            defaultValue={dailyRequestsPerUser}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="monthlyBudgetUsd">Plafond mensuel ($)</Label>
          <Input
            id="monthlyBudgetUsd"
            name="monthlyBudgetUsd"
            type="number"
            min={0}
            step="0.5"
            defaultValue={monthlyBudgetUsd}
            className="mt-1"
          />
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement..." : "Enregistrer la configuration IA"}
      </Button>
    </form>
  );
}
