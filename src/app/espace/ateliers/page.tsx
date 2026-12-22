import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { WorkshopsSuite } from "@/features/workshops/components/workshops-suite";
import { deleteWorkshopAction } from "@/features/workshops/actions";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Ateliers professionnels QHSSE" };

export default async function AteliersPage() {
  const ctx = await requireAuthenticatedUser();
  const supabase = await createClient();

  const { data: saved } = await supabase
    .from("professional_workshops")
    .select("id, workshop_type, title, summary_metrics, updated_at")
    .eq("user_id", ctx.userId)
    .order("updated_at", { ascending: false })
    .limit(20);

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Ateliers professionnels numériques</h1>
        <p className="text-sm text-muted-foreground">
          Outils interactifs opérationnels (Niveaux 2 &amp; 3) : matrices de risques, arbre des
          causes, rapports d&apos;inspection, calculateurs TF/TG/VLEP/AMDEC et préparation
          d&apos;audit interne. Les exercices virtuels constituent des compétences simulées et ne se
          substituent pas à la pratique terrain.
        </p>
      </div>

      <WorkshopsSuite />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Mes ateliers enregistrés ({saved?.length ?? 0})</h2>
        {(saved ?? []).length === 0 ? (
          <Card>
            <p className="text-sm text-muted-foreground">
              Aucun atelier enregistré pour l&apos;instant. Complétez un outil ci-dessus et cliquez sur
              « Enregistrer ».
            </p>
          </Card>
        ) : (
          <div className="grid gap-3">
            {(saved ?? []).map((w) => (
              <Card key={w.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge tone="primary">{w.workshop_type}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(w.updated_at)}</span>
                  </div>
                  <p className="text-sm font-semibold">{w.title}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {JSON.stringify(w.summary_metrics)}
                  </p>
                </div>
                <form action={deleteWorkshopAction}>
                  <input type="hidden" name="id" value={w.id} />
                  <Button type="submit" size="sm" variant="outline">
                    Supprimer
                  </Button>
                </form>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
