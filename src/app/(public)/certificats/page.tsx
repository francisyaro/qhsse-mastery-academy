import type { Metadata } from "next";
import { Alert, Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Certificats internes",
};

export default function CertificatsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Certificats internes de réussite</h1>
        <p className="font-serif text-lg text-muted-foreground">
          Des preuves numériques vérifiables des résultats obtenus sur la plateforme, prévues à partir
          de la version V0.4.
        </p>
      </div>

      <Alert tone="warning">
        <strong>Mention importante :</strong> les certificats délivrés par QHSSE Mastery Academy sont
        exclusivement des <strong>certificats internes de réussite</strong>. Ils ne constituent ni un
        diplôme universitaire, ni une équivalence ECTS, ni une qualification NEBOSH, IOSH ou ISO.
      </Alert>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold">Garanties d&apos;intégrité (V0.4)</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>Vérification stricte des conditions pédagogiques côté serveur avant émission.</li>
          <li>Identifiant unique, QR code et page de vérification publique à données minimales.</li>
          <li>Mécanisme de révocation et traçabilité complète des émissions.</li>
          <li>Distinction explicite entre connaissances théoriques et compétences simulées.</li>
        </ul>
      </Card>
    </div>
  );
}
