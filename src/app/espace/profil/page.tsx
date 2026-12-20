import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ProfilPage() {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profil</h1>
        <p className="text-sm text-muted-foreground">Gérez vos informations d&apos;identité.</p>
      </div>

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Adresse électronique :</span>
          <strong className="text-foreground">{ctx.email}</strong>
          {ctx.roles.map((r) => (
            <Badge key={r} tone="primary">
              {r}
            </Badge>
          ))}
        </div>

        <ProfileForm
          fullName={ctx.profile?.full_name ?? ""}
          displayName={ctx.profile?.display_name ?? ""}
          locale={ctx.profile?.locale ?? "fr"}
        />
      </Card>
    </div>
  );
}
