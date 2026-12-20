import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Vérification de l'adresse électronique" };

export default function VerificationEmailPage() {
  return (
    <Card className="space-y-4 text-center">
      <MailCheck className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
      <h1 className="text-2xl font-bold tracking-tight">Vérifiez votre boîte de réception</h1>
      <p className="text-sm text-muted-foreground">
        Un lien de confirmation vous a été envoyé. Cliquez sur ce lien pour activer votre compte et
        accéder au parcours d&apos;accueil.
      </p>
      <div className="pt-2">
        <Link href="/connexion" className={buttonVariants({ variant: "outline" })}>
          Retour à la connexion
        </Link>
      </div>
    </Card>
  );
}
