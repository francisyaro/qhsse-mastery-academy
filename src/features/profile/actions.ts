"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { profileSchema } from "./schemas";
import type { ActionResult } from "@/features/auth/actions";

export async function updateProfileAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });

  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    displayName: formData.get("displayName") ? String(formData.get("displayName")) : "",
    locale: formData.get("locale") ?? "fr",
  });

  if (!parsed.success) {
    return {
      error: "Veuillez corriger les champs indiqués.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      display_name: parsed.data.displayName,
      locale: parsed.data.locale,
    })
    .eq("id", ctx.userId);

  if (error) {
    return { error: "Impossible de mettre à jour le profil." };
  }

  await supabase.rpc("log_audit_event", {
    p_action: "profile.updated",
    p_target_type: "user",
    p_target_id: ctx.userId,
  });

  revalidatePath("/espace");
  revalidatePath("/espace/profil");
  return { success: "Profil mis à jour." };
}
