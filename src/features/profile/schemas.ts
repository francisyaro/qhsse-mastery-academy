import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Le nom complet doit contenir au moins 2 caractères.")
    .max(120, "120 caractères maximum."),
  displayName: z
    .string()
    .trim()
    .max(60, "60 caractères maximum.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  locale: z.enum(["fr", "en"]),
});
