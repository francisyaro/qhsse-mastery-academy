import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionContext } from "@/lib/auth/session";
import { isGoogleAuthEnabled } from "@/lib/env";
import { SignInForm } from "@/features/auth/components/auth-forms";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Connexion" };

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erreur?: string }>;
}) {
  const ctx = await getSessionContext();
  if (ctx?.emailConfirmed) redirect("/espace");

  const params = await searchParams;

  return (
    <Card className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Connexion</h1>
        <p className="text-sm text-muted-foreground">
          Accédez à votre espace d&apos;autoformation QHSSE.
        </p>
      </div>
      <SignInForm
        nextPath={params.next}
        googleEnabled={isGoogleAuthEnabled()}
        queryError={params.erreur}
      />
      <p className="text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-primary hover:underline">
          Créer un compte
        </Link>
      </p>
    </Card>
  );
}
