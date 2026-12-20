import { z } from "zod";

export const roleMutationSchema = z.object({
  userId: z.string().uuid("Identifiant utilisateur invalide."),
  role: z.enum(["admin", "super_admin"]),
  operation: z.enum(["grant", "revoke"]),
});
