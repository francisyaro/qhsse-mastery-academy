"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

const statusSchema = z.object({
  moduleId: z.string().uuid(),
  fromStatus: z.enum([
    "draft",
    "in_review",
    "verified",
    "published",
    "needs_revision",
    "archived",
    "quarantined",
  ]),
  toStatus: z.enum([
    "draft",
    "in_review",
    "verified",
    "published",
    "needs_revision",
    "archived",
    "quarantined",
  ]),
});

export async function updateModuleStatusAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAdminUser();
  const parsed = statusSchema.safeParse({
    moduleId: formData.get("moduleId"),
    fromStatus: formData.get("fromStatus"),
    toStatus: formData.get("toStatus"),
  });

  if (!parsed.success) {
    return { error: "Statut invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("modules")
    .update({
      status: parsed.data.toStatus,
      published_at: parsed.data.toStatus === "published" ? new Date().toISOString() : null,
    })
    .eq("id", parsed.data.moduleId);

  if (error) {
    return { error: "Impossible de modifier le statut du module." };
  }

  await Promise.all([
    supabase.from("content_reviews").insert({
      entity_type: "module",
      entity_id: parsed.data.moduleId,
      reviewer_id: ctx.userId,
      from_status: parsed.data.fromStatus,
      to_status: parsed.data.toStatus,
      notes: "Mise à jour depuis l'interface d'administration V0.2",
    }),
    supabase.rpc("log_audit_event", {
      p_action: "content.status_changed",
      p_target_type: "module",
      p_target_id: parsed.data.moduleId,
      p_metadata: { from: parsed.data.fromStatus, to: parsed.data.toStatus },
    }),
  ]);

  revalidatePath("/admin/contenus");
  revalidatePath("/catalogue");
  revalidatePath("/espace/formations");
  return { success: "Statut mis à jour." };
}
