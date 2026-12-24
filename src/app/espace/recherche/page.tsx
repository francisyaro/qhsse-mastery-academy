import { BookOpenCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import {
  ResearchProjectWorkspace,
  type ResearchProjectRow,
} from "@/features/simulations/components/research-project-form";

export default async function RecherchePage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data } = await supabase
    .from("professional_projects")
    .select(
      "id, project_type, title, problem_statement, objectives, methodology, simulated_data_notes, analysis_and_results, conclusions, status, updated_at",
    )
    .eq("user_id", ctx.userId)
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
          <BookOpenCheck className="h-4 w-4" />
          Projet de recherche appliquée (V3.5)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Méthodologie de recherche &amp; Rapports d&apos;expertise
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          Formulez une problématique QHSSE, construisez un protocole rigoureux, distinguez clairement les
          données simulées des observations terrain et exportez vos rapports au format Markdown.
        </p>
      </div>

      <ResearchProjectWorkspace projects={(data ?? []) as ResearchProjectRow[]} />
    </div>
  );
}
