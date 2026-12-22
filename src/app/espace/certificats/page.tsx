import type { Metadata } from "next";
import Link from "next/link";
import { Download, ExternalLink, ShieldCheck } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { listLearnerCertificatesAndEligibility } from "@/features/certificates/queries";
import { IssueCertificateForm } from "@/features/certificates/components/issue-certificate-form";
import { IssueLevelCertificateForm } from "@/features/certificates/components/issue-level-certificate-form";
import { formatDate } from "@/lib/utils";
import { Alert, Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Mes certificats" };

export default async function MesCertificatsPage() {
  const ctx = await requireAuthenticatedUser();
  const { certificates, eligibleModules, eligibleLevels } =
    await listLearnerCertificatesAndEligibility(ctx.userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mes certificats internes</h1>
          <p className="text-sm text-muted-foreground">
            Certificats PDF avec QR code émis automatiquement côté serveur après réussite de
            l&apos;examen final d&apos;un module.
          </p>
        </div>
        <Link href="/verifier" className={buttonVariants({ variant: "outline", size: "sm" })}>
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Page de vérification publique
        </Link>
      </div>

      <Alert tone="warning">
        <strong>Valeur des certificats :</strong> ce sont des{" "}
        <strong>certificats internes de réussite</strong> attestant uniquement de vos résultats sur
        QHSSE Mastery Academy. Ils ne constituent ni un diplôme universitaire ni une qualification
        NEBOSH, IOSH ou ISO.
      </Alert>

      {/* Niveaux éligibles */}
      {eligibleLevels.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Parcours de niveau validés</h2>
          <div className="grid gap-3">
            {eligibleLevels.map((el) => (
              <Card key={el.levelId} className="space-y-3 border-primary/40 bg-primary/5 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-primary">
                      {el.levelCode}
                    </span>
                    <h3 className="text-base font-semibold">{el.levelTitle} — Parcours complet</h3>
                  </div>
                  <Badge tone="success">Examen final Niveau 1 réussi</Badge>
                </div>
                <IssueLevelCertificateForm
                  levelId={el.levelId}
                  alreadyIssued={el.alreadyIssued}
                />
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Modules éligibles */}
      {eligibleModules.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Modules validés éligibles</h2>
          <div className="grid gap-3">
            {eligibleModules.map((em) => (
              <Card key={em.moduleId} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-semibold text-primary">
                      {em.moduleCode}
                    </span>
                    <h3 className="text-sm font-semibold">{em.moduleTitle}</h3>
                  </div>
                  <Badge tone="success">
                    Examen réussi ({Math.round(em.bestScoreRatio * 100)} %)
                  </Badge>
                </div>
                <IssueCertificateForm moduleId={em.moduleId} alreadyIssued={em.alreadyIssued} />
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Certificats délivrés */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Certificats délivrés ({certificates.length})</h2>
        {certificates.length === 0 ? (
          <Card className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Aucun certificat n&apos;a encore été émis. Réussissez l&apos;examen final d&apos;un
              module (`QHSSE-101`, `QHSSE-102` ou `QHSSE-103`, seuil interne 80 %) pour débloquer
              l&apos;émission automatique.
            </p>
            <div>
              <Link href="/espace/formations" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Accéder à mes formations
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4">
            {certificates.map((cert) => (
              <Card key={cert.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {cert.public_code}
                      </span>
                      <Badge tone={cert.status === "active" ? "success" : "danger"}>
                        {cert.status === "active" ? "Actif" : "Révoqué"}
                      </Badge>
                      <Badge tone="neutral">
                        Score : {Math.round(cert.score_ratio * 100)} %
                      </Badge>
                    </div>
                    <h3 className="text-base font-semibold">{cert.scope_title}</h3>
                    <p className="text-xs text-muted-foreground">
                      Émis le {formatDate(cert.issued_at)} · Nom public :{" "}
                      {cert.show_learner_name_publicly ? "Autorisé" : "Masqué"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/api/certificates/${cert.public_code}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ size: "sm" })}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Télécharger PDF
                    </a>
                    <Link
                      href={`/verifier/${cert.public_code}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Vérifier
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
