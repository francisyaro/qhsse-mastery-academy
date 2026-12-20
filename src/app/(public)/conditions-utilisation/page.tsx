import type { Metadata } from "next";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Conditions d'utilisation",
};

export default function ConditionsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Conditions d&apos;utilisation</h1>
      <Card className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong>Nature du service :</strong> QHSSE Mastery Academy est une plateforme numérique
          d&apos;autoformation en QHSSE.
        </p>
        <p>
          <strong>Absence d&apos;agrément officiel :</strong> les parcours proposés ne délivrent pas de
          diplôme universitaire ni de qualification NEBOSH, IOSH ou ISO. Les certificats générés par la
          plateforme (à partir de V0.4) sont strictement des certificats internes de réussite.
        </p>
        <p>
          <strong>Intégrité :</strong> toute tentative de contournement des évaluations ou d&apos;accès
          non autorisé aux données d&apos;autrui entraîne la suspension du compte.
        </p>
        <p>
          <strong>Propriété intellectuelle :</strong> les contenus pédagogiques originaux et références
          respectent les licences des sources citées.
        </p>
      </Card>
    </div>
  );
}
