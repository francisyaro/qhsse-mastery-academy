"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, XCircle, FlaskConical, ShieldAlert } from "lucide-react";
import { submitSimulationAction, type SimulationSubmitResult } from "../actions";
import { Button } from "@/components/ui/button";

export interface SimulationView {
  id: string;
  code: string;
  category: string;
  title: string;
  roleLevel: string;
  difficulty: number;
  description: string;
  briefingData: Record<string, string>;
  scenarios: {
    id: string;
    stepOrder: number;
    prompt: string;
    dataSheet: Record<string, string>;
    options: { id: string; label: string }[];
  }[];
  bestScore?: number | null;
}

const CATEGORY_LABEL: Record<string, string> = {
  inspection: "Inspection terrain",
  hygiene_lab: "Hygiène industrielle",
  audit: "Audit interne",
  crisis: "Gestion de crise",
  virtual_company: "Entreprise virtuelle",
};

export function SimulationRunner({ simulations }: { simulations: SimulationView[] }) {
  const [selectedId, setSelectedId] = useState<string>(simulations[0]?.id ?? "");
  const active = simulations.find((s) => s.id === selectedId) ?? simulations[0];

  if (!active) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
        Aucune simulation publiée pour le moment.
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="space-y-2">
        {simulations.map((sim) => {
          const isSelected = sim.id === active.id;
          return (
            <button
              key={sim.id}
              type="button"
              onClick={() => setSelectedId(sim.id)}
              className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                isSelected
                  ? "border-primary bg-primary/5"
                  : "border-border bg-card hover:bg-accent/50"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{CATEGORY_LABEL[sim.category] ?? sim.category}</span>
                {sim.bestScore !== null && sim.bestScore !== undefined && (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                    {Math.round(sim.bestScore * 100)} %
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold">{sim.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {sim.roleLevel} · Difficulté {sim.difficulty}/3
              </p>
            </button>
          );
        })}
      </div>

      <SimulationSession key={active.id} simulation={active} />
    </div>
  );
}

function SimulationSession({ simulation }: { simulation: SimulationView }) {
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [state, action, pending] = useActionState<SimulationSubmitResult, FormData>(
    submitSimulationAction,
    {},
  );

  const allAnswered =
    simulation.scenarios.length > 0 &&
    simulation.scenarios.every((sc) => Boolean(decisions[sc.id]));

  return (
    <div className="space-y-5 rounded-lg border border-border bg-card p-6">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-medium text-primary">
            <FlaskConical className="h-3.5 w-3.5" />
            {simulation.code}
          </span>
          <span className="rounded bg-muted px-2 py-0.5 text-muted-foreground">
            Rôle : {simulation.roleLevel}
          </span>
          <span className="rounded bg-amber-500/15 px-2 py-0.5 text-amber-800 dark:text-amber-300">
            Données simulées — Compétence simulée
          </span>
        </div>
        <h2 className="text-xl font-semibold">{simulation.title}</h2>
        <p className="text-sm text-muted-foreground">{simulation.description}</p>
      </div>

      {Object.keys(simulation.briefingData).length > 0 && (
        <div className="rounded-md border border-border bg-muted/40 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Fiche de briefing (scénario fictif)
          </p>
          <dl className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
            {Object.entries(simulation.briefingData).map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <form action={action} className="space-y-6">
        <input type="hidden" name="simulationId" value={simulation.id} />
        <input type="hidden" name="decisionsJson" value={JSON.stringify(decisions)} />

        {simulation.scenarios.map((sc) => (
          <div key={sc.id} className="space-y-3 rounded-md border border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Étape {sc.stepOrder}
            </p>
            <p className="text-sm font-medium leading-relaxed">{sc.prompt}</p>

            {Object.keys(sc.dataSheet).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {Object.entries(sc.dataSheet).map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded border border-border bg-muted/50 px-2.5 py-1 text-xs"
                  >
                    <strong className="text-muted-foreground">{k.replace(/_/g, " ")} :</strong> {v}
                  </span>
                ))}
              </div>
            )}

            <div className="space-y-2 pt-1">
              {sc.options.map((opt) => {
                const checked = decisions[sc.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-3 text-sm transition-colors ${
                      checked
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-accent/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`scenario-${sc.id}`}
                      value={opt.id}
                      checked={checked}
                      onChange={() =>
                        setDecisions((prev) => ({
                          ...prev,
                          [sc.id]: opt.id,
                        }))
                      }
                      className="mt-0.5"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}

        {state.error && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldAlert className="h-4 w-4 text-amber-600" />
            Une simulation virtuelle ne remplace ni une habilitation réglementaire ni l&apos;expérience terrain.
          </p>
          <Button type="submit" disabled={!allAnswered || pending}>
            {pending ? "Évaluation côté serveur..." : "Soumettre mes décisions"}
          </Button>
        </div>
      </form>

      {state.feedback && state.feedback.length > 0 && (
        <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">
              Résultat de la simulation : {Math.round((state.scoreRatio ?? 0) * 100)} %
            </h3>
            <span
              className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                state.passed
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              {state.passed ? "Scénario maîtrisé (seuil interne 75 %)" : "À retravailler"}
            </span>
          </div>
          <div className="space-y-2.5">
            {state.feedback.map((item) => (
              <div
                key={item.step_order}
                className="rounded-md border border-border bg-card p-3.5 text-sm"
              >
                <div className="flex items-center gap-2 font-medium">
                  {item.is_correct ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-destructive" />
                  )}
                  <span>Étape {item.step_order}</span>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">{item.rationale}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
