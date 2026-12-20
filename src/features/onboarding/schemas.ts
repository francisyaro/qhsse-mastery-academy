import { z } from "zod";

export const ACADEMIC_LEVELS = [
  { value: "bac_ou_moins", label: "Baccalauréat ou équivalent" },
  { value: "bac_plus_1_2", label: "Bac +1 / Bac +2 (BTS, DUT, L1/L2)" },
  { value: "bac_plus_3", label: "Bac +3 (Licence / Licence Pro)" },
  { value: "bac_plus_4_5", label: "Bac +4 / Bac +5 (Master / Ingénieur)" },
  { value: "doctorat", label: "Doctorat ou équivalent" },
  { value: "autodidacte", label: "Parcours professionnel / autodidacte" },
] as const;

export const INTEREST_DOMAINS = [
  "Qualité (ISO 9001)",
  "Santé et sécurité au travail (ISO 45001)",
  "Environnement (ISO 14001)",
  "Hygiène industrielle et toxicologie",
  "Sécurité des procédés et risques majeurs",
  "Audit de systèmes de management",
  "Gestion de crise et continuité",
  "Contexte africain (mines, BTP, énergie)",
] as const;

export const TARGET_QUALIFICATIONS = [
  "Parcours interne Niveau 1 (Fondamentaux)",
  "Parcours interne Niveaux 2–3 (Technicien / Chargé)",
  "Parcours interne Niveaux 4–5 (Manager / Expertise)",
  "Préparation NEBOSH International General Certificate",
  "Préparation NEBOSH Level 6 International Diploma",
  "Préparation IOSH Managing Safely",
  "Préparation Audit ISO (9001 / 14001 / 45001)",
] as const;

export const onboardingSchema = z.object({
  academicLevel: z.string().min(1, "Sélectionnez votre niveau académique."),
  professionalExperienceYears: z.coerce
    .number()
    .int()
    .min(0, "Valeur minimale : 0.")
    .max(60, "Valeur maximale : 60."),
  priorKnowledge: z.array(z.string().trim().min(1)).default([]),
  goals: z.array(z.string().trim().min(1)).min(1, "Indiquez au moins un objectif de formation."),
  interestDomains: z.array(z.string().trim().min(1)).min(1, "Sélectionnez au moins un domaine."),
  weeklyHours: z.coerce
    .number()
    .min(1, "Minimum 1 heure par semaine.")
    .max(80, "Maximum 80 heures par semaine."),
  preferredLanguage: z.enum(["fr", "en"]),
  targetQualifications: z.array(z.string().trim().min(1)).default([]),
  targetDate: z
    .string()
    .optional()
    .transform((v) => (v && v.trim().length > 0 ? v.trim() : null)),
  totalPlanHours: z.coerce
    .number()
    .int()
    .min(20, "Minimum 20 heures.")
    .max(10000, "Maximum 10 000 heures.")
    .default(2400),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;

export function estimateStudyWeeks(totalPlanHours: number, weeklyHours: number): number {
  if (totalPlanHours <= 0 || weeklyHours <= 0) return 0;
  return Math.ceil(totalPlanHours / weeklyHours);
}
