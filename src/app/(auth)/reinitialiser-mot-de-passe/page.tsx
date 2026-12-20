import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/features/auth/components/auth-forms";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function ReinitialiserMotDePassePage() {
  return (
    <Card className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Définir un nouveau mot de passe</h1>
        <p className="text-sm text-muted-foreground">
          Choisissez un mot de passe robuste pour sécuriser votre compte.
        </p>
      </div>
      <UpdatePasswordForm />
    </Card>
  );
}
