import "server-only";
import crypto from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { detectPromptInjection, sanitizeUserPrompt } from "./safety";
import {
  buildDeterministicTutorReply,
  callExternalLLM,
  detectConfiguredExternalProvider,
  gradeOpenAnswerDeterministic,
} from "./providers";
import type {
  AIProviderName,
  OpenGradingOutput,
  RagChunk,
  RubricCriterion,
  TutorResponse,
} from "./types";

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

export async function retrieveVerifiedRagChunks(
  query: string,
  moduleCode?: string | null,
  limit = 4,
): Promise<RagChunk[]> {
  const supabase = await createClient();
  let q = supabase
    .from("document_embeddings")
    .select("chunk_code, source_code, module_code, title, issuer, url, content, keywords")
    .eq("verification_status", "verified");

  if (moduleCode) {
    q = q.or(`module_code.eq.${moduleCode},module_code.is.null`);
  }

  const { data } = await q.limit(80);
  if (!data || data.length === 0) return [];

  const qTokens = normalizeTokens(query);
  const scored = data
    .map((row) => {
      const haystack = `${row.title} ${row.content}`.toLowerCase();
      const kws = (row.keywords ?? []) as string[];
      let score = 0;
      for (const tok of qTokens) {
        if (kws.includes(tok)) score += 3;
        else if (haystack.includes(tok)) score += 1;
      }
      return { row, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored.map(({ row }) => ({
    chunkCode: row.chunk_code,
    sourceCode: row.source_code,
    title: row.title,
    issuer: row.issuer,
    url: row.url,
    content: row.content,
  }));
}

async function checkQuotaAndSettings(userId: string) {
  const supabase = await createClient();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [{ data: settings }, { count: usedToday }, { data: activeAttempt }] = await Promise.all([
    supabase
      .from("ai_provider_settings")
      .select("ai_enabled, preferred_provider, daily_requests_per_user")
      .eq("id", "default")
      .maybeSingle(),
    supabase
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", since),
    supabase
      .from("assessment_attempts")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "in_progress")
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    aiEnabled: settings?.ai_enabled ?? true,
    preferredProvider: (settings?.preferred_provider ?? "local_fallback") as AIProviderName,
    dailyLimit: settings?.daily_requests_per_user ?? 30,
    usedToday: usedToday ?? 0,
    hasActiveAssessment: Boolean(activeAttempt),
  };
}

export async function runSocraticTutor(params: {
  userId: string;
  question: string;
  moduleCode?: string | null;
  learnerLevel?: string | null;
}): Promise<TutorResponse> {
  const cleanQuestion = sanitizeUserPrompt(params.question, 1500);
  const inj = detectPromptInjection(cleanQuestion);
  if (inj.flagged) {
    return {
      answer: inj.reason ?? "Demande bloquée par la politique de sécurité.",
      socraticQuestion: "Quelle notion QHSSE souhaitez-vous réviser ou clarifier ?",
      citedSources: [],
      grounded: false,
      provider: "local_fallback",
      model: "safety-guard",
      cached: false,
    };
  }

  const guard = await checkQuotaAndSettings(params.userId);
  if (guard.hasActiveAssessment) {
    return {
      answer:
        "Une évaluation est actuellement en cours sur votre compte. Pour préserver l'intégrité des résultats, le tuteur est désactivé jusqu'à la soumission de votre tentative.",
      socraticQuestion: "Terminez et soumettez votre évaluation, puis revenez réviser vos points faibles ici.",
      citedSources: [],
      grounded: false,
      provider: "local_fallback",
      model: "exam-integrity-guard",
      cached: false,
    };
  }

  if (guard.usedToday >= guard.dailyLimit) {
    return {
      answer: `Vous avez atteint votre quota journalier (${guard.dailyLimit} interactions / 24 h). Les cours, le glossaire et les évaluations objectives restent pleinement accessibles.`,
      socraticQuestion: "Souhaitez-vous consulter vos fiches de révision SM-2 en attendant ?",
      citedSources: [],
      grounded: false,
      provider: "local_fallback",
      model: "quota-guard",
      cached: false,
    };
  }

  const supabase = await createClient();
  const cacheKey = crypto
    .createHash("sha256")
    .update(`tutor:${params.moduleCode ?? "all"}:${cleanQuestion.toLowerCase()}`)
    .digest("hex");

  const { data: cached } = await supabase
    .from("ai_response_cache")
    .select("response_json, provider, model")
    .eq("cache_key", cacheKey)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (cached?.response_json) {
    await supabase.from("ai_usage_logs").insert({
      user_id: params.userId,
      task_type: "tutor",
      provider: cached.provider,
      model: cached.model,
      cached: true,
      estimated_cost_usd: 0,
      status: "ok",
    });
    return { ...(cached.response_json as Omit<TutorResponse, "cached">), cached: true };
  }

  const chunks = await retrieveVerifiedRagChunks(cleanQuestion, params.moduleCode, 4);
  const citedSources = chunks.map((c) => ({
    code: c.sourceCode ?? c.chunkCode,
    title: c.title,
    issuer: c.issuer,
    url: c.url,
  }));

  const extProvider = guard.aiEnabled ? detectConfiguredExternalProvider() : null;
  let result: TutorResponse;
  let promptTokens = 0;
  let completionTokens = 0;
  let costUsd = 0;

  if (extProvider && guard.preferredProvider !== "local_fallback") {
    try {
      const contextText = chunks
        .map((c) => `[${c.sourceCode ?? c.chunkCode}] ${c.title} (${c.issuer}) :\n${c.content}`)
        .join("\n\n");
      const systemPrompt =
        "Tu es le tuteur socratique de QHSSE Mastery Academy. Réponds en français uniquement à partir des EXTRAITS VÉRIFIÉS fournis. Cite les codes de sources. Si les extraits ne suffisent pas, dis-le explicitement sans inventer de référence. Termine par une question socratique courte.";
      const userPrompt = `Niveau apprenant : ${params.learnerLevel ?? "débutant"}.\nEXTRAITS VÉRIFIÉS :\n${contextText || "Aucun extrait pertinent."}\n\nQUESTION APPRENANT :\n${cleanQuestion}`;

      const llm = await callExternalLLM(extProvider, systemPrompt, userPrompt);
      promptTokens = llm.promptTokens;
      completionTokens = llm.completionTokens;
      costUsd = llm.estimatedCostUsd;
      result = {
        answer: llm.text,
        socraticQuestion: "Voulez-vous tester votre compréhension sur un cas pratique du module ?",
        citedSources,
        grounded: chunks.length > 0,
        provider: llm.provider,
        model: llm.model,
        cached: false,
      };
    } catch {
      const fb = buildDeterministicTutorReply(cleanQuestion, chunks);
      result = {
        ...fb,
        citedSources,
        provider: "local_fallback",
        model: "deterministic-rag-v1",
        cached: false,
      };
    }
  } else {
    const fb = buildDeterministicTutorReply(cleanQuestion, chunks);
    result = {
      ...fb,
      citedSources,
      provider: "local_fallback",
      model: "deterministic-rag-v1",
      cached: false,
    };
  }

  await Promise.all([
    supabase.from("ai_usage_logs").insert({
      user_id: params.userId,
      task_type: "tutor",
      provider: result.provider,
      model: result.model,
      prompt_tokens: promptTokens,
      completion_tokens: completionTokens,
      estimated_cost_usd: costUsd,
      cached: false,
      status: "ok",
    }),
    supabase.from("ai_response_cache").upsert({
      cache_key: cacheKey,
      task_type: "tutor",
      response_json: result,
      provider: result.provider,
      model: result.model,
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }),
  ]);

  return result;
}

export async function runOpenAnswerGrading(params: {
  userId: string;
  submittedText: string;
  criteria: RubricCriterion[];
  minConfidence: number;
}): Promise<OpenGradingOutput> {
  const clean = sanitizeUserPrompt(params.submittedText, 6000);
  const output = gradeOpenAnswerDeterministic(clean, params.criteria, params.minConfidence);

  const supabase = await createClient();
  await supabase.from("ai_usage_logs").insert({
    user_id: params.userId,
    task_type: "open_grading",
    provider: output.provider,
    model: output.model,
    estimated_cost_usd: 0,
    cached: false,
    status: "ok",
  });

  return output;
}
