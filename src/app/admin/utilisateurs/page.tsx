import type { Metadata } from "next";
import { hasRole, requireAdminUser } from "@/lib/auth/session";
import { listAdminUsers } from "@/features/admin/queries";
import { RoleMutationButton } from "@/features/admin/components/role-mutation-button";
import { formatDate } from "@/lib/utils";
import { Alert, Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Utilisateurs & rôles" };

export default async function AdminUsersPage() {
  const ctx = await requireAdminUser();
  const isSuper = hasRole(ctx.roles, "super_admin");
  const users = await listAdminUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Utilisateurs &amp; rôles</h1>
        <p className="text-sm text-muted-foreground">
          La gestion des rôles privilégiés est réservée au rôle <code>super_admin</code> et chaque
          modification est journalisée.
        </p>
      </div>

      {!isSuper && (
        <Alert tone="info">
          Vous disposez d&apos;un accès en lecture seule. Seul un super administrateur peut attribuer ou
          retirer un rôle privilégié.
        </Alert>
      )}

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Utilisateur</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Rôles</th>
              <th className="px-4 py-3">Inscription</th>
              {isSuper && <th className="px-4 py-3">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => {
              const isSelf = u.id === ctx.userId;
              return (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{u.full_name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={u.email_confirmed_at ? "success" : "warning"}>
                      {u.email_confirmed_at ? "Vérifié" : "En attente"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {u.roles.map((r) => (
                        <Badge key={r} tone={r === "learner" ? "neutral" : "primary"}>
                          {r}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(u.created_at)}
                  </td>
                  {isSuper && (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <RoleMutationButton
                          userId={u.id}
                          role="admin"
                          hasRole={u.roles.includes("admin")}
                        />
                        <RoleMutationButton
                          userId={u.id}
                          role="super_admin"
                          hasRole={u.roles.includes("super_admin")}
                          disabled={isSelf && u.roles.includes("super_admin")}
                        />
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
