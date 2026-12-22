"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

const issueSchema = z.object({
  moduleId: z.string().uuid(),
  showNamePublicly: z.boolean().default(false),
});

const revokeSchema = z.object({
  certificateId: z.string().uuid(),
  reason: z.string().trim().min(5, "Motif requis (5 caractères minimum).").max(500),
});

export async function issueModuleCertificateAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const parsed = issueSchema.safeParse({
    moduleId: formData.get("moduleId"),
    showNamePublicly: formData.get("showNamePublicly") === "on",
  });

  if (!parsed.success) {
    return { error: "Paramètres invalides." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("issue_module_certificate", {
    p_module_id: parsed.data.moduleId,
    p_show_learner_name: parsed.data.showNamePublicly,
  });

  if (error) {
    return { error: `Émission impossible : ${error.message}` };
  }

  revalidatePath("/espace/certificats");
  revalidatePath("/espace/passeport");
  return { success: "Certificat interne généré et enregistré côté serveur." };
}

const issueLevelSchema = z.object({
  levelId: z.string().uuid(),
  showNamePublicly: z.boolean().default(false),
});

export async function issueLevelCertificateAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAuthenticatedUser();
  const parsed = issueLevelSchema.safeParse({
    levelId: formData.get("levelId"),
    showNamePublicly: formData.get("showNamePublicly") === "on",
  });

  if (!parsed.success) return { error: "Paramètres invalides." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("issue_level_certificate", {
    p_level_id: parsed.data.levelId,
    p_show_learner_name: parsed.data.showNamePublicly,
  });

  if (error) return { error: `Émission impossible : ${error.message}` };

  revalidatePath("/espace/certificats");
  revalidatePath("/espace/passeport");
  return { success: "Certificat interne de Niveau 1 généré côté serveur." };
}

export async function revokeCertificateAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  await requireAdminUser();
  const parsed = revokeSchema.safeParse({
    certificateId: formData.get("certificateId"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return { error: "Veuillez saisir un motif de révocation (5 caractères min.)." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_certificate", {
    p_certificate_id: parsed.data.certificateId,
    p_reason: parsed.data.reason,
  });

  if (error) {
    return { error: `Révocation impossible : ${error.message}` };
  }

  revalidatePath("/admin/certificats");
  revalidatePath("/admin/journal");
  return { success: "Certificat révoqué et tracé dans le journal." };
}
