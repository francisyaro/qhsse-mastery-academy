import { z } from "zod";

export const questionTypeSchema = z.enum([
  "single_choice",
  "multiple_choice",
  "true_false",
  "matching",
  "ordering",
  "fill_blank",
  "numeric",
  "hazard_identification",
  "risk_matrix",
]);

export type QuestionType = z.infer<typeof questionTypeSchema>;

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  single_choice: "Choix unique",
  multiple_choice: "Choix multiples",
  true_false: "Vrai ou faux",
  matching: "Association",
  ordering: "Classement",
  fill_blank: "Texte à compléter",
  numeric: "Exercice numérique",
  hazard_identification: "Identification de dangers",
  risk_matrix: "Matrice de risques",
};

export const questionSeedSchema = z.object({
  code: z.string().min(3),
  moduleCode: z.string().min(3),
  segmentCode: z.string().min(3),
  questionType: questionTypeSchema,
  objectiveCode: z.string().min(2),
  competencyCode: z.string().min(2),
  bloomLevel: z.number().int().min(1).max(6),
  difficulty: z.number().int().min(1).max(3),
  points: z.number().positive().default(1),
  sourceCode: z.string().min(2),
  prompt: z.string().min(10),
  payload: z.record(z.string(), z.unknown()),
  correctAnswer: z.unknown(),
  tolerance: z.number().min(0).default(0),
  explanation: z.string().min(15),
});

export type QuestionSeed = z.infer<typeof questionSeedSchema>;

export interface RemediationItem {
  objective_code: string;
  segment_code: string | null;
  segment_title: string | null;
  failed_count: number;
}

/** Miroir pur TypeScript de la règle de notation déterministe SQL (pour tests unitaires). */
export function gradeDeterministically(
  type: QuestionType,
  submitted: unknown,
  correct: unknown,
  tolerance = 0,
): boolean {
  if (submitted === null || submitted === undefined) return false;

  if (type === "single_choice" || type === "true_false") {
    return String(submitted).trim().toLowerCase() === String(correct).trim().toLowerCase();
  }

  if (type === "multiple_choice" || type === "hazard_identification") {
    if (!Array.isArray(submitted) || !Array.isArray(correct)) return false;
    const a = submitted.map((x) => String(x).trim().toLowerCase()).sort();
    const b = correct.map((x) => String(x).trim().toLowerCase()).sort();
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  if (type === "ordering") {
    if (!Array.isArray(submitted) || !Array.isArray(correct)) return false;
    const a = submitted.map((x) => String(x).trim().toLowerCase());
    const b = correct.map((x) => String(x).trim().toLowerCase());
    return a.length === b.length && a.every((v, i) => v === b[i]);
  }

  if (type === "matching") {
    if (
      typeof submitted !== "object" ||
      typeof correct !== "object" ||
      Array.isArray(submitted) ||
      Array.isArray(correct)
    ) {
      return false;
    }
    const sub = submitted as Record<string, unknown>;
    const cor = correct as Record<string, unknown>;
    const keys = Object.keys(cor);
    if (Object.keys(sub).length !== keys.length) return false;
    return keys.every(
      (k) => String(sub[k] ?? "").trim().toLowerCase() === String(cor[k] ?? "").trim().toLowerCase(),
    );
  }

  if (type === "fill_blank") {
    const val = String(submitted).trim().toLowerCase();
    if (Array.isArray(correct)) {
      return correct.some((c) => String(c).trim().toLowerCase() === val);
    }
    return val === String(correct).trim().toLowerCase();
  }

  if (type === "numeric") {
    const numSub = Number(String(submitted).trim().replace(",", "."));
    const numCor = Number(correct);
    if (Number.isNaN(numSub) || Number.isNaN(numCor)) return false;
    return Math.abs(numSub - numCor) <= tolerance;
  }

  if (type === "risk_matrix") {
    if (typeof submitted !== "object" || typeof correct !== "object") return false;
    const s = submitted as Record<string, unknown>;
    const c = correct as Record<string, unknown>;
    return (
      Number(s.probability) === Number(c.probability) &&
      Number(s.severity) === Number(c.severity) &&
      String(s.level ?? "").trim().toLowerCase() === String(c.level ?? "").trim().toLowerCase()
    );
  }

  return false;
}
