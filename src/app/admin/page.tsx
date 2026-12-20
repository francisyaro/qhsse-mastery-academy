import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/session";
import { listAdminUsers, listAuditLogs, listSystemSettings } from "@/features/admin/queries";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Administration" };

export default async function AdminOverviewPage() {
  await requireAdminUser();
  const [users, logs, settings] = await Promise.all([
    listAdminUsers(),
    listAuditLogs(10),
    listSystemSettings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Vue générale</h1>
        <p className="text-sm text-muted-foreground">
          Informations système et indicateurs réels de la plateforme (V0.1).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Comptes inscrits</p>
          <p className="text-2xl font-bold">{users.length}</p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Comptes vérifiés</p>
          <p className="text-2xl font-bold">
            {users.filter((u) => Boolean(u.email_confirmed_at)).length}
          </p>
        </Card>
        <Card className="space-y-1">
          <p className="text-xs font-medium uppercase text-muted-foreground">Événements récents</p>
          <p className="text-2xl font-bold">{logs.length}</p>
        </Card>
      </div>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Paramètres système internes</h2>
        <div className="divide-y divide-border text-sm">
          {settings.map((s) => (
            <div key={s.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <p className="font-mono text-xs font-semibold text-foreground">{s.key}</p>
                <p className="text-xs text-muted-foreground">{s.description}</p>
              </div>
              <span className="font-mono text-xs text-primary">{JSON.stringify(s.value)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
