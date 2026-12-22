"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Clock } from "lucide-react";
import { submitAssessmentAction } from "@/features/assessment/actions";
import { QUESTION_TYPE_LABELS } from "@/features/assessment/schemas";
import type { PublicAttemptQuestion } from "@/features/assessment/queries";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Badge, Card, Input, Select } from "@/components/ui/primitives";

const initialState: ActionResult = {};

interface ChoiceOption {
  id: string;
  label: string;
}

export function AttemptRunner({
  attemptId,
  assessmentCode,
  expiresAt,
  questions,
}: {
  attemptId: string;
  assessmentCode: string;
  expiresAt: string | null;
  questions: PublicAttemptQuestion[];
}) {
  const [state, action, pending] = React.useActionState(submitAssessmentAction, initialState);
  const [answers, setAnswers] = React.useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const q of questions) {
      if (q.questionType === "ordering") {
        const items = (q.payload.items as ChoiceOption[] | undefined) ?? [];
        init[q.versionId] = items.map((i) => i.id);
      } else if (q.questionType === "multiple_choice" || q.questionType === "hazard_identification") {
        init[q.versionId] = [];
      } else if (q.questionType === "matching") {
        init[q.versionId] = {};
      } else if (q.questionType === "risk_matrix") {
        init[q.versionId] = { probability: 1, severity: 1, level: "faible" };
      } else {
        init[q.versionId] = "";
      }
    }
    return init;
  });

  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(() => {
    if (!expiresAt) return null;
    return Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
  });

  const hasTimer = expiresAt !== null;
  React.useEffect(() => {
    if (!hasTimer) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimer]);

  const setAnswer = (vid: string, val: unknown) => {
    setAnswers((prev) => ({ ...prev, [vid]: val }));
  };

  const toggleMulti = (vid: string, optId: string) => {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[vid]) ? (prev[vid] as string[]) : [];
      const next = cur.includes(optId) ? cur.filter((x) => x !== optId) : [...cur, optId];
      return { ...prev, [vid]: next };
    });
  };

  const moveOrder = (vid: string, idx: number, dir: -1 | 1) => {
    setAnswers((prev) => {
      const cur = Array.isArray(prev[vid]) ? [...(prev[vid] as string[])] : [];
      const target = idx + dir;
      if (target < 0 || target >= cur.length) return prev;
      const tmp = cur[idx]!;
      cur[idx] = cur[target]!;
      cur[target] = tmp;
      return { ...prev, [vid]: cur };
    });
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="attemptId" value={attemptId} />
      <input type="hidden" name="assessmentCode" value={assessmentCode} />
      <input type="hidden" name="answersJson" value={JSON.stringify(answers)} />

      {secondsLeft !== null && (
        <div className="sticky top-16 z-20 flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2.5 text-sm shadow-xs">
          <span className="text-muted-foreground">{questions.length} questions — correction côté serveur</span>
          <span
            className={`inline-flex items-center gap-1.5 font-mono font-semibold ${
              secondsLeft < 120 ? "text-danger" : "text-primary"
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            {formatClock(secondsLeft)}
          </span>
        </div>
      )}

      {state.error && <Alert tone="danger">{state.error}</Alert>}

      <div className="space-y-5">
        {questions.map((q, idx) => (
          <Card key={q.versionId} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">Question {idx + 1}</Badge>
                <Badge tone="neutral">{QUESTION_TYPE_LABELS[q.questionType]}</Badge>
                <Badge tone="neutral">{q.points} pt</Badge>
              </div>
              <span className="font-mono text-xs text-muted-foreground">{q.objectiveCode}</span>
            </div>

            <p className="text-base font-medium leading-relaxed text-foreground">{q.prompt}</p>

            {/* Choix unique / Vrai ou faux */}
            {(q.questionType === "single_choice" || q.questionType === "true_false") && (
              <div className="space-y-2">
                {((q.payload.options as ChoiceOption[] | undefined) ?? []).map((opt) => (
                  <label
                    key={opt.id}
                    className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border bg-background p-3 text-sm hover:bg-surface-muted/60"
                  >
                    <input
                      type="radio"
                      name={`q-${q.versionId}`}
                      value={opt.id}
                      checked={answers[q.versionId] === opt.id}
                      onChange={() => setAnswer(q.versionId, opt.id)}
                      className="mt-0.5 h-4 w-4"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Choix multiples / Identification de dangers */}
            {(q.questionType === "multiple_choice" || q.questionType === "hazard_identification") && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Sélectionnez toutes les réponses exactes.
                </p>
                {((q.payload.options as ChoiceOption[] | undefined) ?? []).map((opt) => {
                  const selected = Array.isArray(answers[q.versionId])
                    ? (answers[q.versionId] as string[]).includes(opt.id)
                    : false;
                  return (
                    <label
                      key={opt.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-md border border-border bg-background p-3 text-sm hover:bg-surface-muted/60"
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleMulti(q.versionId, opt.id)}
                        className="mt-0.5 h-4 w-4"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Classement */}
            {q.questionType === "ordering" && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Utilisez les flèches pour ordonner du 1er au dernier.
                </p>
                {(Array.isArray(answers[q.versionId]) ? (answers[q.versionId] as string[]) : []).map(
                  (itemId, pos, arr) => {
                    const items = (q.payload.items as ChoiceOption[] | undefined) ?? [];
                    const label = items.find((i) => i.id === itemId)?.label ?? itemId;
                    return (
                      <div
                        key={itemId}
                        className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm"
                      >
                        <span>
                          <strong className="mr-2 font-mono text-primary">{pos + 1}.</strong>
                          {label}
                        </span>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={pos === 0}
                            onClick={() => moveOrder(q.versionId, pos, -1)}
                            aria-label="Monter"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={pos === arr.length - 1}
                            onClick={() => moveOrder(q.versionId, pos, 1)}
                            aria-label="Descendre"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            )}

            {/* Association */}
            {q.questionType === "matching" && (
              <div className="space-y-3">
                {((q.payload.leftItems as ChoiceOption[] | undefined) ?? []).map((left) => {
                  const rightOpts = (q.payload.rightOptions as ChoiceOption[] | undefined) ?? [];
                  const mapVal = (answers[q.versionId] as Record<string, string>) ?? {};
                  return (
                    <div
                      key={left.id}
                      className="grid items-center gap-2 rounded-md border border-border bg-background p-3 sm:grid-cols-2"
                    >
                      <span className="text-sm font-medium">{left.label}</span>
                      <Select
                        value={mapVal[left.id] ?? ""}
                        onChange={(e) =>
                          setAnswer(q.versionId, { ...mapVal, [left.id]: e.target.value })
                        }
                      >
                        <option value="">— Choisir —</option>
                        {rightOpts.map((ro) => (
                          <option key={ro.id} value={ro.id}>
                            {ro.label}
                          </option>
                        ))}
                      </Select>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Texte à compléter */}
            {q.questionType === "fill_blank" && (
              <Input
                type="text"
                value={String(answers[q.versionId] ?? "")}
                placeholder={String(q.payload.placeholder ?? "Votre réponse")}
                onChange={(e) => setAnswer(q.versionId, e.target.value)}
                className="max-w-md"
              />
            )}

            {/* Exercice numérique */}
            {q.questionType === "numeric" && (
              <div className="flex items-center gap-3">
                <Input
                  type="text"
                  inputMode="decimal"
                  value={String(answers[q.versionId] ?? "")}
                  placeholder={String(q.payload.placeholder ?? "Valeur numérique")}
                  onChange={(e) => setAnswer(q.versionId, e.target.value)}
                  className="max-w-xs"
                />
                {Boolean(q.payload.unit) && (
                  <span className="text-xs text-muted-foreground">{String(q.payload.unit)}</span>
                )}
              </div>
            )}

            {/* Matrice de risques */}
            {q.questionType === "risk_matrix" && (
              <div className="grid gap-3 rounded-md border border-border bg-background p-4 sm:grid-cols-3">
                {(() => {
                  const cur = (answers[q.versionId] as {
                    probability: number;
                    severity: number;
                    level: string;
                  }) ?? { probability: 1, severity: 1, level: "faible" };
                  return (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground">
                          Probabilité (1 à 4)
                        </label>
                        <Select
                          value={String(cur.probability)}
                          onChange={(e) =>
                            setAnswer(q.versionId, { ...cur, probability: Number(e.target.value) })
                          }
                          className="mt-1"
                        >
                          <option value="1">1 — Rare</option>
                          <option value="2">2 — Peu probable</option>
                          <option value="3">3 — Probable</option>
                          <option value="4">4 — Très probable</option>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground">
                          Gravité (1 à 4)
                        </label>
                        <Select
                          value={String(cur.severity)}
                          onChange={(e) =>
                            setAnswer(q.versionId, { ...cur, severity: Number(e.target.value) })
                          }
                          className="mt-1"
                        >
                          <option value="1">1 — Mineure</option>
                          <option value="2">2 — Modérée</option>
                          <option value="3">3 — Grave</option>
                          <option value="4">4 — Mortelle</option>
                        </Select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground">
                          Niveau de criticité
                        </label>
                        <Select
                          value={cur.level}
                          onChange={(e) => setAnswer(q.versionId, { ...cur, level: e.target.value })}
                          className="mt-1"
                        >
                          <option value="faible">Faible</option>
                          <option value="eleve">Élevé</option>
                          <option value="critique">Critique</option>
                        </Select>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border pt-4">
        <p className="text-xs text-muted-foreground">
          La soumission est définitive et corrigée automatiquement côté serveur.
        </p>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Correction côté serveur..." : "Soumettre mes réponses"}
        </Button>
      </div>
    </form>
  );
}
