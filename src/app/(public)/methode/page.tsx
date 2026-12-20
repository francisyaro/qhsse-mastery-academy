import type { Metadata } from "next";
import { Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Méthode pédagogique",
};

export default function MethodePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">Méthode pédagogique</h1>
        <p className="font-serif text-lg text-muted-foreground">
          Un apprentissage par la maîtrise, structuré selon la taxonomie de Bloom et appuyé sur des
          évaluations objectives corrigées côté serveur.
        </p>
      </div>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold">Hiérarchie des enseignements</h2>
        <p className="text-sm text-muted-foreground">
          Parcours → Niveau → Semestre → Unité d&apos;enseignement → Module → Chapitre → Segment
          (10 à 25 min) → Activité → Évaluation.
        </p>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold">Seuils internes et remédiation</h2>
        <p className="text-sm text-muted-foreground">
          La simple lecture d&apos;un segment ne valide pas son acquisition. Le déblocage repose sur une
          évaluation courte (seuil interne configurable fixé à 80 % par défaut — jamais présenté comme un
          seuil officiel). En cas d&apos;échec, les objectifs non maîtrisés sont identifiés, les segments
          pertinents sont recommandés et une nouvelle évaluation est générée à partir de la banque de
          questions.
        </p>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold">Distinction des acquis</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>
            <strong>Connaissances théoriques</strong> : évaluées par tests objectifs et questions
            structurées.
          </li>
          <li>
            <strong>Compétences simulées</strong> : exercées sur études de cas et ateliers numériques.
          </li>
          <li>
            <strong>Compétences professionnelles terrain</strong> : signalées comme nécessitant une
            pratique réelle et jamais validées par la plateforme seule.
          </li>
        </ul>
      </Card>
    </div>
  );
}
