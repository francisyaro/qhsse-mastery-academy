"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { hasRole, requireAdminUser } from "@/lib/auth/session";
import { roleMutationSchema } from "./schemas";
import type { ActionResult } from "@/features/auth/actions";

export async function mutateUserRoleAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAdminUser();
  if (!hasRole(ctx.roles, "super_admin")) {
    return { error: "Seul un super administrateur peut modifier les rôles." };
  }

  const parsed = roleMutationSchema.safeParse({
    userId: formData.get("userId"),
    role: formData.get("role"),
    operation: formData.get("operation"),
  });

  if (!parsed.success) {
    return { error: "Paramètres de rôle invalides." };
  }

  const supabase = await createClient();
  const fn = parsed.data.operation === "grant" ? "grant_role" : "revoke_role";
  const { error } = await supabase.rpc(fn, {
    p_user_id: parsed.data.userId,
    p_role: parsed.data.role,
  });

  if (error) {
    return { error: `Opération refusée : ${error.message}` };
  }

  revalidatePath("/admin/utilisateurs");
  revalidatePath("/admin/journal");
  return {
    success:
      parsed.data.operation === "grant"
        ? `Rôle ${parsed.data.role} attribué.`
        : `Rôle ${parsed.data.role} retiré.`,
  };
}
