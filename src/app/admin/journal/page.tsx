import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/session";
import { listAuditLogs } from "@/features/admin/queries";
import { formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Journal d'audit" };

export default async function AdminJournalPage() {
  await requireAdminUser();
  const logs = await listAuditLogs(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Journal des actions sensibles</h1>
        <p className="text-sm text-muted-foreground">
          Historique en lecture seule (100 derniers événements).
        </p>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Acteur</th>
              <th className="px-4 py-3">Cible</th>
              <th className="px-4 py-3">Détails</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  Aucun événement enregistré.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground">
                    {formatDate(log.created_at)}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs">{log.action}</td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                    {log.actor_id ? log.actor_id.slice(0, 8) : "système"}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                    {log.target_type ? `${log.target_type}:${log.target_id?.slice(0, 8) ?? ""}` : "—"}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">
                    {JSON.stringify(log.metadata)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
