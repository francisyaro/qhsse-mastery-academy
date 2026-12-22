import "server-only";
import type { AIProviderName, OpenGradingOutput, RagChunk, RubricCriterion } from "./types";

interface LLMResult {
  text: string;
  provider: AIProviderName;
  model: string;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
}

export function detectConfiguredExternalProvider(): Exclude<
  AIProviderName,
  "local_fallback"
> | null {
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.ANTHROPIC_API_KEY?.trim()) return "anthropic";
  if (process.env.OSS_AI_BASE_URL?.trim()) return "openai_compatible";
  return null;
}

export async function callExternalLLM(
  provider: Exclude<AIProviderName, "local_fallback">,
  systemPrompt: string,
  userPrompt: string,
): Promise<LLMResult> {
  if (provider === "openai" || provider === "openai_compatible") {
    const baseUrl =
      provider === "openai"
        ? "https://api.openai.com/v1"
        : (process.env.OSS_AI_BASE_URL?.trim().replace(/\/$/, "") ?? "");
    const apiKey =
      provider === "openai"
        ? (process.env.OPENAI_API_KEY?.trim() ?? "")
        : (process.env.OSS_AI_API_KEY?.trim() ?? "");
    const model =
      provider === "openai"
        ? (process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini")
        : (process.env.OSS_AI_MODEL?.trim() || "llama-3.1-8b-instruct");

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!res.ok) throw new Error(`Provider ${provider} HTTP ${res.status}`);
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    const pt = json.usage?.prompt_tokens ?? 0;
    const ct = json.usage?.completion_tokens ?? 0;
    return {
      text: json.choices?.[0]?.message?.content ?? "",
      provider,
      model,
      promptTokens: pt,
      completionTokens: ct,
      estimatedCostUsd: provider === "openai" ? (pt * 0.15 + ct * 0.6) / 1_000_000 : 0,
    };
  }

  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.2 },
        }),
      },
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
    };
    const pt = json.usageMetadata?.promptTokenCount ?? 0;
    const ct = json.usageMetadata?.candidatesTokenCount ?? 0;
    return {
      text: json.candidates?.[0]?.content?.parts?.[0]?.text ?? "",
      provider: "gemini",
      model,
      promptTokens: pt,
      completionTokens: ct,
      estimatedCostUsd: (pt * 0.1 + ct * 0.4) / 1_000_000,
    };
  }

  // Anthropic Claude
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim() ?? "";
  const model = process.env.ANTHROPIC_MODEL?.trim() || "claude-3-5-haiku-latest";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model,
      max_tokens: 800,
      temperature: 0.2,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}`);
  const json = (await res.json()) as {
    content?: { text?: string }[];
    usage?: { input_tokens?: number; output_tokens?: number };
  };
  const pt = json.usage?.input_tokens ?? 0;
  const ct = json.usage?.output_tokens ?? 0;
  return {
    text: json.content?.[0]?.text ?? "",
    provider: "anthropic",
    model,
    promptTokens: pt,
    completionTokens: ct,
    estimatedCostUsd: (pt * 0.8 + ct * 4.0) / 1_000_000,
  };
}

/** Repli déterministe 0 € fondé uniquement sur les extraits vérifiés du corpus RAG. */
export function buildDeterministicTutorReply(
  question: string,
  chunks: RagChunk[],
): { answer: string; socraticQuestion: string; grounded: boolean } {
  if (chunks.length === 0) {
    return {
      answer:
        "Je ne dispose pas d'une ressource vérifiée suffisante dans la bibliothèque documentaire actuelle pour répondre avec certitude à cette question. Consultez les modules publiés (`QHSSE-101`, `QHSSE-102`, `QHSSE-103`) ou reformulez en précisant le concept visé.",
      socraticQuestion:
        "À quel module ou à quelle situation de travail précise rattachez-vous cette question ?",
      grounded: false,
    };
  }

  const top = chunks.slice(0, 2);
  const summary = top
    .map((c) => `• **${c.title}** (${c.sourceCode ?? c.issuer}) : ${c.content.slice(0, 320)}...`)
    .join("\n\n");

  return {
    answer: `Voici les éléments issus de nos sources vérifiées en lien avec votre question :\n\n${summary}`,
    socraticQuestion:
      "Comment appliqueriez-vous concrètement ce principe sur un poste de travail ou un chantier que vous connaissez ?",
    grounded: true,
  };
}

/** Correction déterministe de secours sur grille (ne valide jamais automatiquement avec faible confiance). */
export function gradeOpenAnswerDeterministic(
  submittedText: string,
  criteria: RubricCriterion[],
  minConfidence: number,
): OpenGradingOutput {
  const norm = submittedText
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  let weightedScore = 0;
  let totalWeight = 0;
  const criteriaFeedback = criteria.map((c) => {
    totalWeight += c.weight;
    const hits = c.keywords.filter((kw) => norm.includes(kw.toLowerCase()));
    const met = hits.length >= 1;
    if (met) weightedScore += c.weight;
    return {
      id: c.id,
      label: c.label,
      met,
      comment: met
        ? `Notions repérées (${hits.slice(0, 3).join(", ")}).`
        : "Critère non clairement identifié dans votre argumentation.",
    };
  });

  const scoreRatio = totalWeight > 0 ? Math.round((weightedScore / totalWeight) * 10000) / 10000 : 0;
  // En mode déterministe sans LLM externe, la confiance reste plafonnée à 0.65 (< 0.75) :
  // conformément au cahier des charges, aucune compétence n'est validée automatiquement sur faible confiance.
  const confidenceScore = 0.65;
  const status =
    confidenceScore >= minConfidence ? "accepted" : "low_confidence_review_needed";

  return {
    scoreRatio,
    confidenceScore,
    status,
    criteriaFeedback,
    generalFeedback:
      "Évaluation réalisée en mode de secours sans modèle d'IA externe (confiance 65 %, inférieure au seuil de 75 %). Comparez votre rédaction avec la réponse de référence et validez la compétence via l'évaluation objective du module.",
    provider: "local_fallback",
    model: "rubric-deterministic-v1",
    secondPassUsed: false,
  };
}
