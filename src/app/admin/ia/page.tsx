import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser } from "@/lib/auth/session";
import { AiSettingsForm } from "@/features/adaptive/components/ai-settings-form";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Supervision & coûts IA" };

export default async function AdminIaPage() {
  await requireAdminUser();
  const supabase = await createClient();

  const [{ data: settings }, { data: logs }] = await Promise.all([
    supabase
      .from("ai_provider_settings")
      .select("ai_enabled, preferred_provider, daily_requests_per_user, monthly_budget_usd")
      .eq("id", "default")
      .maybeSingle(),
    supabase
      .from("ai_usage_logs")
      .select("id, task_type, provider, model, prompt_tokens, completion_tokens, estimated_cost_usd, cached, status, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const totalCost = (logs ?? []).reduce((acc, l) => acc + Number(l.estimated_cost_usd ?? 0), 0);
  const cachedHits = (logs ?? []).filter((l) => l.cached).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Supervision &amp; maîtrise des coûts IA</h1>
        <p className="text-sm text-muted-foreground">
          Quotas, sélection du fournisseur, désactivation d&apos;urgence et suivi réel des appels.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Appels journalisés</p>
          <p className="text-2xl font-bold">{logs?.length ?? 0}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Réponses depuis le cache</p>
          <p className="text-2xl font-bold">{cachedHits}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Coût estimé cumulé</p>
          <p className="text-2xl font-bold">${totalCost.toFixed(4)}</p>
        </Card>
      </div>

      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">Configuration du routeur IA</h2>
        <AiSettingsForm
          aiEnabled={settings?.ai_enabled ?? true}
          preferredProvider={settings?.preferred_provider ?? "local_fallback"}
          dailyRequestsPerUser={settings?.daily_requests_per_user ?? 30}
          monthlyBudgetUsd={Number(settings?.monthly_budget_usd ?? 0)}
        />
      </Card>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-surface-muted uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">Date</th>
              <th className="px-4 py-2.5">Tâche</th>
              <th className="px-4 py-2.5">Fournisseur / Modèle</th>
              <th className="px-4 py-2.5">Cache</th>
              <th className="px-4 py-2.5">Coût ($)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {(logs ?? []).length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  Aucun appel IA journalisé.
                </td>
              </tr>
            ) : (
              (logs ?? []).map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2 text-muted-foreground">{formatDate(l.created_at)}</td>
                  <td className="px-4 py-2 font-mono">{l.task_type}</td>
                  <td className="px-4 py-2 font-mono">
                    {l.provider} / {l.model}
                  </td>
                  <td className="px-4 py-2">
                    <Badge tone={l.cached ? "success" : "neutral"}>{l.cached ? "Oui" : "Non"}</Badge>
                  </td>
                  <td className="px-4 py-2 font-mono">${Number(l.estimated_cost_usd).toFixed(5)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
