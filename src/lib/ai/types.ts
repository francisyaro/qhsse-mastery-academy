export type AIProviderName =
  | "openai"
  | "gemini"
  | "anthropic"
  | "openai_compatible"
  | "local_fallback";

export type AITaskType = "tutor" | "rag" | "open_grading";

export interface RagChunk {
  chunkCode: string;
  sourceCode: string | null;
  title: string;
  issuer: string;
  url: string;
  content: string;
}

export interface TutorResponse {
  answer: string;
  socraticQuestion: string;
  citedSources: { code: string; title: string; issuer: string; url: string }[];
  grounded: boolean;
  provider: AIProviderName;
  model: string;
  cached: boolean;
}

export interface RubricCriterion {
  id: string;
  label: string;
  weight: number;
  keywords: string[];
}

export interface OpenGradingOutput {
  scoreRatio: number;
  confidenceScore: number;
  status: "accepted" | "low_confidence_review_needed";
  criteriaFeedback: { id: string; label: string; met: boolean; comment: string }[];
  generalFeedback: string;
  provider: AIProviderName;
  model: string;
  secondPassUsed: boolean;
}
