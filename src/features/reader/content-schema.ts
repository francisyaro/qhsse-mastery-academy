import { z } from "zod";

export const calloutKindSchema = z.enum([
  "key_takeaway",
  "warning",
  "regulation",
  "field_example",
]);

export const contentBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal("paragraph"),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal("callout"),
    kind: calloutKindSchema,
    title: z.string().min(1),
    text: z.string().min(1),
  }),
  z.object({
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(z.string().min(1)).min(1),
  }),
  z.object({
    type: z.literal("table"),
    caption: z.string().optional(),
    headers: z.array(z.string().min(1)).min(1),
    rows: z.array(z.array(z.string())).min(1),
  }),
  z.object({
    type: z.literal("formula"),
    expression: z.string().min(1),
    explanation: z.string().min(1),
  }),
  z.object({
    type: z.literal("exercise"),
    title: z.string().min(1),
    prompt: z.string().min(1),
    guidance: z.string().min(1),
  }),
]);

export const contentBlocksSchema = z.array(contentBlockSchema).min(1);

export type ContentBlock = z.infer<typeof contentBlockSchema>;

export const learningObjectiveSchema = z.object({
  code: z.string().min(1),
  bloomLevel: z.number().int().min(1).max(6),
  text: z.string().min(1),
});

export const competencyTagSchema = z.object({
  code: z.string().min(1),
  label: z.string().min(1),
  nature: z.enum(["knowledge", "simulated_skill", "field_required"]),
});

export type LearningObjective = z.infer<typeof learningObjectiveSchema>;
export type CompetencyTag = z.infer<typeof competencyTagSchema>;

export const BLOOM_LABELS: Record<number, string> = {
  1: "Mémoriser",
  2: "Comprendre",
  3: "Appliquer",
  4: "Analyser",
  5: "Évaluer",
  6: "Créer",
};

export const CONTENT_STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  in_review: "En révision",
  verified: "Vérifié",
  published: "Publié",
  needs_revision: "À réviser",
  archived: "Archivé",
  quarantined: "En quarantaine",
};

export function computeCompletionPercent(readCount: number, totalCount: number): number {
  if (totalCount <= 0) return 0;
  return Math.min(100, Math.round((readCount / totalCount) * 100));
}
