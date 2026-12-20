import type { Metadata } from "next";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Présentation de l'académie",
};

export default function AcademiePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Présentation de l&apos;académie</h1>
        <p className="font-serif text-lg leading-relaxed text-muted-foreground">
          Construire une compétence solide en Qualité, Hygiène, Santé, Sécurité et Environnement en
          autoformation structurée, sans sacrifier la rigueur scientifique.
        </p>
      </div>

      <Card className="space-y-4">
        <h2 className="text-xl font-semibold">Notre mission</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          QHSSE Mastery Academy organise les savoirs fondamentaux, techniques, managériaux et
          d&apos;expertise en un curriculum progressif de sept niveaux internes, complété par des
          parcours de préparation aux qualifications internationales (NEBOSH, IOSH, audit ISO).
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          L&apos;architecture est développée de manière incrémentale : chaque fonctionnalité n&apos;est
          exposée que lorsqu&apos;elle est opérationnelle, testée et documentée.
        </p>
      </Card>

      <Card className="space-y-4">
        <h2 className="text-xl font-semibold">Ce que l&apos;académie n&apos;est pas</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          <li>
            Les niveaux inspirés de la Licence et du Master sont des <strong>niveaux pédagogiques internes</strong> ;
            ils ne confèrent ni diplôme universitaire ni crédits ECTS.
          </li>
          <li>
            La plateforme n&apos;est pas un Learning Partner NEBOSH, ni un prestataire agréé IOSH, ni un
            organisme certificateur ISO.
          </li>
          <li>
            Les exercices et simulations ne remplacent pas l&apos;expérience professionnelle sur le
            terrain ni les habilitations réglementaires.
          </li>
        </ul>
      </Card>
    </div>
  );
}
