"use client";

import * as React from "react";
import { updateProfileAction } from "@/features/profile/actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Input, Label, Select } from "@/components/ui/primitives";

const initialState: ActionResult = {};

export function ProfileForm({
  fullName,
  displayName,
  locale,
}: {
  fullName: string;
  displayName: string;
  locale: "fr" | "en";
}) {
  const [state, action, pending] = React.useActionState(updateProfileAction, initialState);

  return (
    <form action={action} className="space-y-4 max-w-lg">
      {state.error && <Alert tone="danger">{state.error}</Alert>}
      {state.success && <Alert tone="success">{state.success}</Alert>}

      <div>
        <Label htmlFor="fullName">Nom complet</Label>
        <Input id="fullName" name="fullName" defaultValue={fullName} required className="mt-1" />
      </div>
      <div>
        <Label htmlFor="displayName">Nom affiché (optionnel)</Label>
        <Input id="displayName" name="displayName" defaultValue={displayName} className="mt-1" />
      </div>
      <div>
        <Label htmlFor="locale">Langue</Label>
        <Select id="locale" name="locale" defaultValue={locale} className="mt-1">
          <option value="fr">Français</option>
          <option value="en">Anglais (interface FR en V0.1)</option>
        </Select>
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement..." : "Mettre à jour"}
      </Button>
    </form>
  );
}
