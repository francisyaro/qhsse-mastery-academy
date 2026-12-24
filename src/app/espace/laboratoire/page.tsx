import Link from "next/link";
import { FlaskConical, Building2, BookOpenCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  SimulationRunner,
  type SimulationView,
} from "@/features/simulations/components/simulation-runner";

export default async function LaboratoirePage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const [{ data: sims }, { data: scenarios }, { data: attempts }] = await Promise.all([
    supabase
      .from("simulations")
      .select("id, code, category, title, role_level, difficulty, description, briefing_data")
      .eq("status", "published")
      .order("code"),
    supabase
      .from("simulation_scenarios")
      .select("id, simulation_id, step_order, prompt, data_sheet, options")
      .order("step_order"),
    supabase
      .from("simulation_attempts")
      .select("simulation_id, score_ratio, passed, completed_at")
      .eq("user_id", ctx.userId)
      .order("completed_at", { ascending: false }),
  ]);

  const bestBySim = new Map<string, number>();
  for (const a of attempts ?? []) {
    const prev = bestBySim.get(a.simulation_id);
    const score = Number(a.score_ratio);
    if (prev === undefined || score > prev) bestBySim.set(a.simulation_id, score);
  }

  const views: SimulationView[] = (sims ?? []).map((s) => ({
    id: s.id,
    code: s.code,
    category: s.category,
    title: s.title,
    roleLevel: s.role_level,
    difficulty: s.difficulty,
    description: s.description,
    briefingData: (s.briefing_data ?? {}) as Record<string, string>,
    scenarios: (scenarios ?? [])
      .filter((sc) => sc.simulation_id === s.id)
      .map((sc) => ({
        id: sc.id,
        stepOrder: sc.step_order,
        prompt: sc.prompt,
        dataSheet: (sc.data_sheet ?? {}) as Record<string, string>,
        options: (sc.options ?? []) as { id: string; label: string }[],
      })),
    bestScore: bestBySim.get(s.id) ?? null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <FlaskConical className="h-4 w-4" />
            Laboratoire virtuel QHSSE (V3.3)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Simulations professionnelles interactives
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Entraînez votre raisonnement QHSSE sur des scénarios industriels structurés (inspection chantier,
            hygiène industrielle, audit ISO 45001, gestion de crise). Les clés de décision sont isolées et
            évaluées côté serveur.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/espace/entreprise-virtuelle"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-accent"
          >
            <Building2 className="h-3.5 w-3.5" />
            Entreprise virtuelle FTIE
          </Link>
          <Link
            href="/espace/recherche"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-accent"
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            Recherche appliquée
          </Link>
        </div>
      </div>

      <SimulationRunner simulations={views} />
    </div>
  );
}
