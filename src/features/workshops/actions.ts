"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

const saveWorkshopSchema = z.object({
  workshopType: z.enum([
    "risk_matrix",
    "cause_tree",
    "inspection_report",
    "action_plan",
    "qhsse_dashboard",
    "non_conformity",
    "internal_audit",
    "workstation_analysis",
    "capstone_n3",
  ]),
  title: z.string().trim().min(3, "Titre requis (3 caractères min.).").max(160),
  payloadJson: z.string().min(2),
  summaryJson: z.string().default("{}"),
});

export async function saveWorkshopAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser();
  const parsed = saveWorkshopSchema.safeParse({
    workshopType: formData.get("workshopType"),
    title: formData.get("title"),
    payloadJson: formData.get("payloadJson"),
    summaryJson: formData.get("summaryJson") || "{}",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Données d'atelier invalides." };
  }

  let payload: Record<string, unknown>;
  let summary: Record<string, unknown>;
  try {
    payload = JSON.parse(parsed.data.payloadJson) as Record<string, unknown>;
    summary = JSON.parse(parsed.data.summaryJson) as Record<string, unknown>;
  } catch {
    return { error: "Format JSON invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("professional_workshops").insert({
    user_id: ctx.userId,
    workshop_type: parsed.data.workshopType,
    title: parsed.data.title,
    payload,
    summary_metrics: summary,
  });

  if (error) return { error: "Impossible d'enregistrer cet atelier." };

  revalidatePath("/espace/ateliers");
  return { success: "Atelier enregistré dans votre portefeuille professionnel." };
}

export async function deleteWorkshopAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("professional_workshops").delete().eq("id", id).eq("user_id", ctx.userId);
  revalidatePath("/espace/ateliers");
}
