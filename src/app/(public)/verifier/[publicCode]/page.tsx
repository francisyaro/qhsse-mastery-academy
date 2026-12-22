import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, XCircle } from "lucide-react";
import { verifyCertificatePublicly } from "@/features/certificates/queries";
import { formatDate } from "@/lib/utils";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Vérification de certificat interne" };

export default async function VerifyCodePage({
  params,
}: {
  params: Promise<{ publicCode: string }>;
}) {
  const { publicCode } = await params;
  const result = await verifyCertificatePublicly(publicCode);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-14 sm:px-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">Résultat de vérification</h1>
        <p className="font-mono text-xs text-muted-foreground">Code recherché : {publicCode}</p>
      </div>

      {!result.found ? (
        <Card className="space-y-4 border-danger/40 bg-danger/5">
          <div className="flex items-center gap-2 text-danger">
            <XCircle className="h-6 w-6" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Certificat introuvable</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Aucun certificat interne ne correspond à cet identifiant dans le registre de QHSSE Mastery
            Academy.
          </p>
          <div>
            <Link href="/verifier" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Essayer un autre identifiant
            </Link>
          </div>
        </Card>
      ) : (
        <Card
          className={`space-y-5 ${
            result.status === "active"
              ? "border-accent/40 bg-surface"
              : "border-danger/40 bg-danger/5"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result.status === "active" ? (
                <CheckCircle2 className="h-6 w-6 text-accent" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-6 w-6 text-danger" aria-hidden="true" />
              )}
              <h2 className="text-lg font-bold">
                {result.status === "active" ? "Certificat authentique et actif" : "Certificat révoqué"}
              </h2>
            </div>
            <Badge tone={result.status === "active" ? "success" : "danger"}>
              {result.status === "active" ? "Actif" : "Révoqué"}
            </Badge>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Organisme émetteur</dt>
              <dd className="font-medium text-foreground">{result.issuer}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Identifiant unique</dt>
              <dd className="font-mono text-xs font-semibold text-primary">{result.public_code}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Formation validée</dt>
              <dd className="font-semibold text-foreground">{result.scope_title}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Date d&apos;émission</dt>
              <dd className="text-foreground">{formatDate(result.issued_at)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Titulaire</dt>
              <dd className="text-foreground">
                {result.learner_name ?? "Non publié publiquement (protection des données)"}
              </dd>
            </div>
          </dl>

          {result.status === "revoked" && (
            <Alert tone="danger">
              <strong>Révocation enregistrée</strong> ({formatDate(result.revoked_at)}) :{" "}
              {result.revocation_reason}
            </Alert>
          )}

          {result.competencies && result.competencies.length > 0 && (
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Compétences évaluées
              </p>
              <ul className="space-y-1.5 text-xs text-foreground">
                {result.competencies.map((c) => (
                  <li key={c.code}>
                    <span className="font-mono font-semibold text-primary">{c.code}</span> — {c.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Alert tone="warning">{result.disclaimer}</Alert>
        </Card>
      )}
    </div>
  );
}
