import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(10, "Le mot de passe doit contenir au moins 10 caractères.")
  .max(128, "Le mot de passe ne doit pas dépasser 128 caractères.")
  .regex(/[A-Z]/, "Ajoutez au moins une lettre majuscule.")
  .regex(/[a-z]/, "Ajoutez au moins une lettre minuscule.")
  .regex(/[0-9]/, "Ajoutez au moins un chiffre.");

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Veuillez saisir votre nom complet (2 caractères minimum).")
      .max(120, "Le nom complet ne doit pas dépasser 120 caractères."),
    email: z.string().trim().email("Adresse électronique invalide.").toLowerCase(),
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptTerms: z.literal(true, {
      error: "Vous devez accepter les conditions d'utilisation et la politique de confidentialité.",
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const signInSchema = z.object({
  email: z.string().trim().email("Adresse électronique invalide.").toLowerCase(),
  password: z.string().min(1, "Veuillez saisir votre mot de passe."),
  next: z.string().optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Adresse électronique invalide.").toLowerCase(),
});

export const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const deleteAccountSchema = z.object({
  confirmation: z.literal("SUPPRIMER", {
    error: "Saisissez exactement SUPPRIMER pour confirmer.",
  }),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
