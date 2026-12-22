import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Clock, ShieldCheck } from "lucide-react";
import { listPublishedModules } from "@/features/catalog/queries";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue des parcours",
};

const UPCOMING_LEVELS = [
  { code: "N2", title: "Niveau 2 — Technicien QHSSE (L2 interne)", status: "Prévu en V2.1" },
  { code: "N3", title: "Niveau 3 — Chargé QHSSE (L3 interne)", status: "Prévu en V2.2" },
  { code: "N4", title: "Niveau 4 — Manager QHSSE (M1 interne)", status: "Prévu en V3.1" },
  { code: "N5", title: "Niveau 5 — Expertise QHSSE avancée (M2 interne)", status: "Prévu en V3.2" },
  { code: "N6", title: "Niveau 6 — Préparation NEBOSH / IOSH / ISO (non agréée)", status: "Prévu en V4.x" },
  { code: "N7", title: "Niveau 7 — Expertise professionnelle et conseil", status: "Prévu en V5.1" },
];

export default async function CataloguePage() {
  const publishedModules = await listPublishedModules();

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <Badge tone="success">V1.0 — Parcours Niveau 1 complet (15 modules, 2 semestres, 6 UE)</Badge>
        <h1 className="text-3xl font-bold tracking-tight">Catalogue des parcours</h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Le Niveau 1 (Fondamentaux QHSSE) est intégralement ouvert à l&apos;étude avec 15 modules,
          leurs évaluations, les examens semestriels, l&apos;examen final de niveau et le certificat
          interne de réussite. Les niveaux N2–N7 restent en préparation.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">Niveau 1 — Fondamentaux QHSSE (modules publiés)</h2>
          <Badge tone="primary">Niveau pédagogique interne inspiré L1</Badge>
        </div>

        <div className="grid gap-4">
          {publishedModules.map((mod) => (
            <Card key={mod.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-primary">{mod.code}</span>
                    <Badge tone="success">Publié · v{mod.version}</Badge>
                    <Badge tone="neutral">Confiance {mod.confidence_level}</Badge>
                  </div>
                  <h3 className="text-lg font-semibold">{mod.title}</h3>
                </div>
                <Link
                  href={`/espace/formations/${mod.code}`}
                  className={buttonVariants({ size: "sm" })}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Ouvrir le module
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">{mod.summary}</p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Durée estimative : {mod.estimated_hours} h
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {mod.learning_objectives.length} objectifs pédagogiques (Bloom)
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-border pt-8">
        <h2 className="text-lg font-semibold">Niveaux ultérieurs (en préparation)</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {UPCOMING_LEVELS.map((lvl) => (
            <Card key={lvl.code} className="flex items-center justify-between gap-2 p-4">
              <span className="text-sm font-medium">{lvl.title}</span>
              <Badge tone="neutral">{lvl.status}</Badge>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
