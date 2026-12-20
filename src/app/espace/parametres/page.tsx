import type { Metadata } from "next";
import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { DeleteAccountForm } from "@/features/auth/components/auth-forms";
import { Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Paramètres" };

export default async function ParametresPage() {
  await requireAuthenticatedUser({ allowUnboarded: true });

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Paramètres</h1>
        <p className="text-sm text-muted-foreground">
          Préférences d&apos;apprentissage, sécurité et gestion du compte.
        </p>
      </div>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Préférences d&apos;apprentissage</h2>
        <p className="text-sm text-muted-foreground">
          Ajustez votre disponibilité hebdomadaire, vos objectifs et vos domaines prioritaires.
        </p>
        <div>
          <Link href="/espace/accueil" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Modifier mes préférences
          </Link>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Mot de passe</h2>
        <p className="text-sm text-muted-foreground">
          Vous pouvez définir un nouveau mot de passe à tout moment.
        </p>
        <div>
          <Link
            href="/reinitialiser-mot-de-passe"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Changer mon mot de passe
          </Link>
        </div>
      </Card>

      <Card className="space-y-4 border-danger/40">
        <h2 className="text-lg font-semibold text-danger">Zone sensible — Suppression du compte</h2>
        <p className="text-sm text-muted-foreground">
          Cette action supprime définitivement votre compte, votre profil et vos préférences. Elle est
          irréversible.
        </p>
        <DeleteAccountForm />
      </Card>
    </div>
  );
}
