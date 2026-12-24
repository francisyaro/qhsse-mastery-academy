import Link from "next/link";
import { Award, BookOpen, CheckCircle2, Compass, ShieldAlert } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/primitives";

const PILLARS = [
  {
    icon: BookOpen,
    title: "Progression par maîtrise",
    text: "La consultation d'un cours ne suffit pas. Chaque segment est validé par une évaluation objective côté serveur (seuil interne par défaut : 80 %).",
  },
  {
    icon: ShieldAlert,
    title: "Rigueur scientifique",
    text: "Chaque contenu pédagogique est sourcé, versionné et classé par niveau de confiance documentaire. Aucune référence inventée.",
  },
  {
    icon: Compass,
    title: "Du niveau débutant à l'expertise",
    text: "Sept niveaux internes structurés et des parcours de préparation aux qualifications internationales (NEBOSH, IOSH, audit ISO).",
  },
  {
    icon: Award,
    title: "Preuves vérifiables et honnêtes",
    text: "Certificats internes de réussite vérifiables par QR code, distinguant clairement théorie, compétences simulées et pratique terrain.",
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <Badge tone="success">Version V3.5 — Parcours L1–M2, Laboratoire virtuel &amp; Recherche</Badge>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              De l&apos;apprentissage à l&apos;expertise professionnelle en QHSSE.
            </h1>
            <p className="font-serif text-lg leading-relaxed text-muted-foreground">
              QHSSE Mastery Academy est une académie numérique d&apos;autoformation dédiée à la Qualité,
              l&apos;Hygiène, la Santé, la Sécurité et l&apos;Environnement — conçue pour apprendre en
              autonomie avec exigence scientifique, évaluations objectives et remédiation ciblée.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/inscription" className={buttonVariants({ size: "lg" })}>
                Créer mon compte apprenant
              </Link>
              <Link href="/catalogue" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Découvrir le catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Principes de l&apos;académie</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {PILLARS.map((item) => (
            <Card key={item.title} className="space-y-3">
              <item.icon className="h-5 w-5 text-primary" aria-hidden="true" />
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="rounded-lg border border-border bg-background p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">Transparence sur l&apos;état actuel</p>
                <p>
                  En version <strong>V3.5</strong>, les niveaux internes 1 à 5 (35 modules de L1 à M2),
                  le moteur d&apos;évaluation autonome, les certificats internes vérifiables, le tuteur IA,
                  les ateliers professionnels, le laboratoire virtuel, l&apos;entreprise virtuelle FTIE et
                  l&apos;espace de recherche appliquée sont opérationnels. Les préparations aux
                  qualifications internationales (NEBOSH, IOSH, ISO) arriveront en <strong>V4.0</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
