import type { Metadata } from "next";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
};

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Politique de confidentialité</h1>
      <Card className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong>Données collectées (V0.1) :</strong> adresse électronique, nom complet, préférences
          d&apos;apprentissage (niveau académique, expérience, objectifs, disponibilité, langue) et
          journaux de sécurité (connexions, modifications de rôles).
        </p>
        <p>
          <strong>Finalité :</strong> gestion de votre compte, personnalisation de votre parcours
          d&apos;autoformation et sécurisation de la plateforme. Aucune donnée n&apos;est revendue ou
          partagée à des fins publicitaires.
        </p>
        <p>
          <strong>Isolation et sécurité :</strong> vos données sont hébergées sur Supabase (PostgreSQL)
          avec isolation par utilisateur (Row Level Security).
        </p>
        <p>
          <strong>Vos droits :</strong> vous pouvez modifier vos informations depuis votre profil et
          supprimer définitivement votre compte depuis la page Paramètres.
        </p>
      </Card>
    </div>
  );
}
