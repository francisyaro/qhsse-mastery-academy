import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/auth/session";
import { isGoogleAuthEnabled } from "@/lib/env";
import { SignUpForm } from "@/features/auth/components/auth-forms";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Inscription" };

export default async function InscriptionPage() {
  const ctx = await getSessionContext();
  if (ctx?.emailConfirmed) redirect("/espace");

  return (
    <Card className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Créer un compte</h1>
        <p className="text-sm text-muted-foreground">
          Un lien de vérification sera envoyé à votre adresse électronique.
        </p>
      </div>
      <SignUpForm googleEnabled={isGoogleAuthEnabled()} />
      <p className="text-center text-sm text-muted-foreground">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-medium text-primary hover:underline">
          Se connecter
        </Link>
      </p>
    </Card>
  );
}
