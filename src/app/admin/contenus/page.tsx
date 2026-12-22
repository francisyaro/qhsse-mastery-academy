import type { Metadata } from "next";
import { requireAdminUser } from "@/lib/auth/session";
import { listAdminContentOverview } from "@/features/admin/content-queries";
import { CONTENT_STATUS_LABELS } from "@/features/reader/content-schema";
import { ModuleStatusControl } from "@/features/admin/components/module-status-control";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Administration des contenus" };

export default async function AdminContenusPage() {
  await requireAdminUser();
  const modules = await listAdminContentOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Administration des contenus</h1>
        <p className="text-sm text-muted-foreground">
          Gouvernance éditoriale et scientifique : statut de publication, versionnement et traçabilité
          dans le journal d&apos;audit.
        </p>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Module</th>
              <th className="px-4 py-3">Structure</th>
              <th className="px-4 py-3">Gouvernance</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Modifier le statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {modules.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3">
                  <p className="font-mono text-xs font-semibold text-primary">{m.code}</p>
                  <p className="font-medium text-foreground">{m.title}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {m.chapterCount} chapitres · {m.segmentCount} segments
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="flex flex-wrap gap-1">
                    <Badge tone="neutral">v{m.version}</Badge>
                    <Badge tone="primary">Confiance {m.confidence_level}</Badge>
                    <Badge tone="neutral">{m.production_mode}</Badge>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge tone={m.status === "published" ? "success" : "warning"}>
                    {CONTENT_STATUS_LABELS[m.status] ?? m.status}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <ModuleStatusControl moduleId={m.id} currentStatus={m.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
