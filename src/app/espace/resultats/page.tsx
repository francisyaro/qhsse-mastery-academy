import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Mes résultats" };

export default async function ResultatsPage() {
  await requireAuthenticatedUser();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Mes résultats</h1>
        <Badge tone="warning">Disponible en V0.3</Badge>
      </div>
      <Card>
        <p className="text-sm text-muted-foreground">
          Vos scores d&apos;évaluations, votre historique de tentatives et vos recommandations de
          remédiation apparaîtront ici dès le déploiement du moteur d&apos;évaluation en V0.3.
        </p>
      </Card>
    </div>
  );
}
