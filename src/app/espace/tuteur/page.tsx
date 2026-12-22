import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { TutorClient } from "@/features/adaptive/components/tutor-client";
import { Alert } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Tuteur intelligent QHSSE" };

export default async function TuteurPage() {
  await requireAuthenticatedUser();

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tuteur intelligent QHSSE</h1>
        <p className="text-sm text-muted-foreground">
          Assistant socratique appuyé sur la bibliothèque documentaire vérifiée (RAG). Cite ses
          sources, signale explicitement les limites documentaires et se verrouille pendant toute
          évaluation en cours.
        </p>
      </div>

      <Alert tone="info">
        <strong>Fonctionnement de secours sans coût :</strong> tant qu&apos;aucune clé API externe
        (OpenAI, Gemini, Anthropic ou modèle open source) n&apos;est activée, le tuteur répond en
        mode déterministe sur les 40 extraits vérifiés de l&apos;académie (0 €). Les évaluations
        objectives restent toujours indépendantes de l&apos;IA.
      </Alert>

      <TutorClient />
    </div>
  );
}
