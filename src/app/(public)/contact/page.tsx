import type { Metadata } from "next";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Contact</h1>
      <Card className="space-y-3 text-sm text-muted-foreground">
        <p>
          QHSSE Mastery Academy est actuellement en phase de construction (V0.1 — usage personnel et
          préproduction).
        </p>
        <p>
          Pour toute question technique, pédagogique ou relative à vos données personnelles, vous pouvez
          ouvrir un ticket sur le dépôt privé du projet ou contacter l&apos;administrateur de la
          plateforme.
        </p>
      </Card>
    </div>
  );
}
