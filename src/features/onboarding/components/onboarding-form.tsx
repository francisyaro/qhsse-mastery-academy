"use client";

import * as React from "react";
import { saveOnboardingAction } from "@/features/onboarding/actions";
import {
  ACADEMIC_LEVELS,
  INTEREST_DOMAINS,
  TARGET_QUALIFICATIONS,
  estimateStudyWeeks,
} from "@/features/onboarding/schemas";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Input, Label, Select } from "@/components/ui/primitives";

export interface InitialPreferences {
  academic_level: string;
  professional_experience_years: number;
  prior_knowledge: string[];
  goals: string[];
  interest_domains: string[];
  weekly_hours: number;
  preferred_language: "fr" | "en";
  target_qualifications: string[];
  target_date: string | null;
  total_plan_hours: number;
}

const initialState: ActionResult = {};

export function OnboardingForm({ initial }: { initial?: InitialPreferences | null }) {
  const [state, action, pending] = React.useActionState(saveOnboardingAction, initialState);
  const [weeklyHours, setWeeklyHours] = React.useState<number>(initial?.weekly_hours ?? 15);
  const [totalHours, setTotalHours] = React.useState<number>(initial?.total_plan_hours ?? 2400);

  const estimatedWeeks = estimateStudyWeeks(totalHours, weeklyHours);

  return (
    <form action={action} className="space-y-6">
      {state.error && <Alert tone="danger">{state.error}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="academicLevel">Niveau académique actuel</Label>
          <Select
            id="academicLevel"
            name="academicLevel"
            defaultValue={initial?.academic_level ?? "bac_ou_moins"}
            className="mt-1"
          >
            {ACADEMIC_LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="professionalExperienceYears">Expérience professionnelle (années)</Label>
          <Input
            id="professionalExperienceYears"
            name="professionalExperienceYears"
            type="number"
            min={0}
            max={60}
            defaultValue={initial?.professional_experience_years ?? 0}
            className="mt-1"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="priorKnowledge">Connaissances préalables en QHSSE (une par ligne)</Label>
        <textarea
          id="priorKnowledge"
          name="priorKnowledge"
          rows={3}
          defaultValue={initial?.prior_knowledge.join("\n") ?? ""}
          placeholder="Ex. : notions de prévention, SST, ISO 9001..."
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
        />
      </div>

      <div>
        <Label htmlFor="goals">Objectifs de formation (un par ligne)</Label>
        <textarea
          id="goals"
          name="goals"
          rows={3}
          required
          defaultValue={
            initial?.goals.join("\n") ??
            "Acquérir les fondamentaux QHSSE\nPréparer une qualification internationale"
          }
          className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
        />
        {state.fieldErrors?.goals && (
          <p className="mt-1 text-xs text-danger">{state.fieldErrors.goals[0]}</p>
        )}
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-foreground">Domaines d&apos;intérêt</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {INTEREST_DOMAINS.map((domain) => (
            <label
              key={domain}
              className="flex items-center gap-2 rounded-md border border-border bg-surface p-2.5 text-sm"
            >
              <input
                type="checkbox"
                name="interestDomains"
                value={domain}
                defaultChecked={
                  initial ? initial.interest_domains.includes(domain) : domain.includes("Santé")
                }
                className="h-4 w-4"
              />
              <span>{domain}</span>
            </label>
          ))}
        </div>
        {state.fieldErrors?.interestDomains && (
          <p className="mt-1 text-xs text-danger">{state.fieldErrors.interestDomains[0]}</p>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-foreground">
          Parcours et qualifications envisagés
        </legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {TARGET_QUALIFICATIONS.map((qual) => (
            <label
              key={qual}
              className="flex items-center gap-2 rounded-md border border-border bg-surface p-2.5 text-sm"
            >
              <input
                type="checkbox"
                name="targetQualifications"
                value={qual}
                defaultChecked={initial?.target_qualifications.includes(qual) ?? false}
                className="h-4 w-4"
              />
              <span>{qual}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="weeklyHours">Disponibilité (heures / semaine)</Label>
          <Input
            id="weeklyHours"
            name="weeklyHours"
            type="number"
            min={1}
            max={80}
            step={0.5}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value) || 0)}
            className="mt-1"
          />
          <p className="mt-1 text-xs text-muted-foreground">Configurable librement (ex. 10 à 38 h).</p>
        </div>

        <div>
          <Label htmlFor="totalPlanHours">Volume indicatif visé (heures)</Label>
          <Input
            id="totalPlanHours"
            name="totalPlanHours"
            type="number"
            min={20}
            max={10000}
            value={totalHours}
            onChange={(e) => setTotalHours(Number(e.target.value) || 0)}
            className="mt-1"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Durée estimée : ~{estimatedWeeks} semaines.
          </p>
        </div>

        <div>
          <Label htmlFor="preferredLanguage">Langue préférée</Label>
          <Select
            id="preferredLanguage"
            name="preferredLanguage"
            defaultValue={initial?.preferred_language ?? "fr"}
            className="mt-1"
          >
            <option value="fr">Français</option>
            <option value="en">Anglais (interface FR en V0.1)</option>
          </Select>
        </div>
      </div>

      <div className="max-w-xs">
        <Label htmlFor="targetDate">Date cible indicative (optionnelle)</Label>
        <Input
          id="targetDate"
          name="targetDate"
          type="date"
          defaultValue={initial?.target_date ?? ""}
          className="mt-1"
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement..." : "Enregistrer mon parcours d'accueil"}
      </Button>
    </form>
  );
}
