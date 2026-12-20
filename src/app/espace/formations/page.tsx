import type { Metadata } from "next";
import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Mes formations" };

export default async function FormationsPage() {
  await requireAuthenticatedUser();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Mes formations</h1>
        <Badge tone="warning">Disponible en V0.2</Badge>
      </div>
      <Card className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Aucune formation n&apos;est encore ouverte à l&apos;inscription. Les trois premiers modules
          exemplaires du Niveau 1 (Introduction au QHSSE, Dangers/risques/prévention, Fondamentaux SST)
          seront livrés en version V0.2.
        </p>
        <div>
          <Link href="/catalogue" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Consulter le plan du catalogue
          </Link>
        </div>
      </Card>
    </div>
  );
}
