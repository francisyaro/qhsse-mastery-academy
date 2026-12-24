"use client";

import { useActionState } from "react";
import { Download, Trash2 } from "lucide-react";
import { saveProjectAction, deleteProjectAction } from "../actions";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";

export interface ResearchProjectRow {
  id: string;
  project_type: string;
  title: string;
  problem_statement: string;
  objectives: string;
  methodology: string;
  simulated_data_notes: string;
  analysis_and_results: string;
  conclusions: string;
  status: string;
  updated_at: string;
}

function downloadMarkdown(p: ResearchProjectRow) {
  const md = [
    `# ${p.title}`,
    "",
    `- Type : ${p.project_type === "applied_research" ? "Projet de recherche appliquée QHSSE" : "Mission Entreprise Virtuelle FTIE"}`,
    `- Statut : ${p.status}`,
    `- Date : ${new Date(p.updated_at).toLocaleDateString("fr-FR")}`,
    `- Mention d'intégrité : Les données simulées mentionnées dans ce document sont strictement pédagogiques.`,
    "",
    "## 1. Problématique",
    p.problem_statement,
    "",
    "## 2. Objectifs",
    p.objectives,
    "",
    "## 3. Méthodologie",
    p.methodology,
    "",
    "## 4. Données (données simulées explicitement identifiées)",
    p.simulated_data_notes || "_Non renseigné_",
    "",
    "## 5. Analyse et résultats",
    p.analysis_and_results || "_Non renseigné_",
    "",
    "## 6. Conclusions et limites",
    p.conclusions || "_Non renseigné_",
    "",
  ].join("\n");

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 50) || "rapport-qhsse"}.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ResearchProjectWorkspace({ projects }: { projects: ResearchProjectRow[] }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(saveProjectAction, {});

  return (
    <div className="space-y-8">
      <form action={action} className="space-y-4 rounded-lg border border-border bg-card p-6">
        <h2 className="text-lg font-semibold">Nouveau rapport de recherche appliquée / mission FTIE</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="projectType" className="text-xs font-medium">
              Type de projet
            </label>
            <select
              id="projectType"
              name="projectType"
              defaultValue="applied_research"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="applied_research">Projet de recherche appliquée (Master / N5)</option>
              <option value="virtual_company_mission">Mission Entreprise Virtuelle FTIE</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="status" className="text-xs font-medium">
              Statut
            </label>
            <select
              id="status"
              name="status"
              defaultValue="draft"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="draft">Brouillon</option>
              <option value="submitted">Soumis (finalisé)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="title" className="text-xs font-medium">
            Titre du projet ou du rapport d&apos;expertise *
          </label>
          <input
            id="title"
            name="title"
            required
            placeholder="Ex. Analyse HAZOP/LOPA d'une unité de stockage solvants (données simulées FTIE)"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="problemStatement" className="text-xs font-medium">
            1. Problématique scientifique ou industrielle *
          </label>
          <textarea
            id="problemStatement"
            name="problemStatement"
            required
            rows={3}
            placeholder="Quelle question précise cherchez-vous à résoudre ?"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="objectives" className="text-xs font-medium">
              2. Objectifs mesurables *
            </label>
            <textarea
              id="objectives"
              name="objectives"
              required
              rows={3}
              placeholder="Objectif principal et objectifs spécifiques..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="methodology" className="text-xs font-medium">
              3. Méthodologie &amp; référentiels *
            </label>
            <textarea
              id="methodology"
              name="methodology"
              required
              rows={3}
              placeholder="Méthode d'analyse (HAZOP, LOPA, ERC, statistiques...), sources vérifiées..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="simulatedDataNotes" className="text-xs font-medium">
            4. Données utilisées (identifier explicitement les données simulées)
          </label>
          <textarea
            id="simulatedDataNotes"
            name="simulatedDataNotes"
            rows={2}
            placeholder="Précisez la provenance et indiquez clairement toute donnée simulée..."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="analysisAndResults" className="text-xs font-medium">
              5. Analyse et résultats
            </label>
            <textarea
              id="analysisAndResults"
              name="analysisAndResults"
              rows={3}
              placeholder="Résultats, calculs, interprétation..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="conclusions" className="text-xs font-medium">
              6. Conclusions, recommandations et limites
            </label>
            <textarea
              id="conclusions"
              name="conclusions"
              rows={3}
              placeholder="Plan d'action argumenté et limites méthodologiques..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        {state.error && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
            {state.success}
          </p>
        )}

        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement..." : "Enregistrer le projet"}
        </Button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Mes rapports enregistrés ({projects.length})</h2>
        {projects.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Aucun projet de recherche enregistré pour l&apos;instant.
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((p) => (
              <div key={p.id} className="rounded-lg border border-border bg-card p-5 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded bg-muted px-2 py-0.5">
                        {p.project_type === "applied_research" ? "Recherche appliquée" : "Mission FTIE"}
                      </span>
                      <span className="rounded bg-primary/10 px-2 py-0.5 font-medium text-primary">
                        {p.status === "submitted" ? "Soumis" : "Brouillon"}
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold">{p.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadMarkdown(p)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-accent"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Exporter (.md)
                    </button>
                    <form action={deleteProjectAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Supprimer
                      </button>
                    </form>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  <strong>Problématique :</strong> {p.problem_statement}
                </p>
                {p.conclusions && (
                  <p className="text-xs text-muted-foreground">
                    <strong>Conclusions :</strong> {p.conclusions}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
