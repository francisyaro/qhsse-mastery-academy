import type { Metadata } from "next";
import Link from "next/link";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Mes certificats" };

export default async function MesCertificatsPage() {
  await requireAuthenticatedUser();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Mes certificats</h1>
        <Badge tone="warning">Disponible en V0.4</Badge>
      </div>
      <Card className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Vous n&apos;avez pas encore de certificat interne de réussite. L&apos;émission automatique
          (PDF + QR code vérifiable) et le passeport de compétences seront introduits en V0.4.
        </p>
        <div>
          <Link href="/certificats" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Comprendre la valeur des certificats internes
          </Link>
        </div>
      </Card>
    </div>
  );
}
