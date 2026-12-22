"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import type { ActionResult } from "@/features/auth/actions";

const markReadSchema = z.object({
  segmentId: z.string().uuid(),
  moduleId: z.string().uuid(),
  moduleCode: z.string().min(1),
  segmentCode: z.string().min(1),
});

const bookmarkSchema = z.object({
  segmentId: z.string().uuid(),
  isBookmarked: z.enum(["true", "false"]),
  moduleCode: z.string().min(1),
  segmentCode: z.string().min(1),
});

const noteSchema = z.object({
  segmentId: z.string().uuid(),
  content: z.string().max(10000, "10 000 caractères maximum."),
  moduleCode: z.string().min(1),
  segmentCode: z.string().min(1),
});

export async function markSegmentReadAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const parsed = markReadSchema.safeParse({
    segmentId: formData.get("segmentId"),
    moduleId: formData.get("moduleId"),
    moduleCode: formData.get("moduleCode"),
    segmentCode: formData.get("segmentCode"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  const now = new Date().toISOString();

  await Promise.all([
    supabase.from("learner_progress").upsert(
      {
        user_id: ctx.userId,
        segment_id: parsed.data.segmentId,
        status: "read",
        completed_at: now,
        last_accessed_at: now,
      },
      { onConflict: "user_id,segment_id" },
    ),
    supabase.from("enrollments").upsert(
      {
        user_id: ctx.userId,
        module_id: parsed.data.moduleId,
        last_segment_id: parsed.data.segmentId,
        last_accessed_at: now,
      },
      { onConflict: "user_id,module_id" },
    ),
  ]);

  revalidatePath("/espace");
  revalidatePath("/espace/formations");
  revalidatePath(`/espace/formations/${parsed.data.moduleCode}`);
  revalidatePath(`/espace/formations/${parsed.data.moduleCode}/${parsed.data.segmentCode}`);
}

export async function toggleBookmarkAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const parsed = bookmarkSchema.safeParse({
    segmentId: formData.get("segmentId"),
    isBookmarked: formData.get("isBookmarked"),
    moduleCode: formData.get("moduleCode"),
    segmentCode: formData.get("segmentCode"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  if (parsed.data.isBookmarked === "true") {
    await supabase
      .from("bookmarks")
      .delete()
      .eq("user_id", ctx.userId)
      .eq("segment_id", parsed.data.segmentId);
  } else {
    await supabase
      .from("bookmarks")
      .upsert(
        { user_id: ctx.userId, segment_id: parsed.data.segmentId },
        { onConflict: "user_id,segment_id" },
      );
  }

  revalidatePath("/espace");
  revalidatePath(`/espace/formations/${parsed.data.moduleCode}/${parsed.data.segmentCode}`);
}

export async function saveLearnerNoteAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const ctx = await requireAuthenticatedUser();
  const parsed = noteSchema.safeParse({
    segmentId: formData.get("segmentId"),
    content: formData.get("content") ?? "",
    moduleCode: formData.get("moduleCode"),
    segmentCode: formData.get("segmentCode"),
  });

  if (!parsed.success) {
    return { error: "Votre note dépasse la limite autorisée." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("learner_notes").upsert(
    {
      user_id: ctx.userId,
      segment_id: parsed.data.segmentId,
      content: parsed.data.content,
    },
    { onConflict: "user_id,segment_id" },
  );

  if (error) {
    return { error: "Impossible d'enregistrer vos notes." };
  }

  revalidatePath(`/espace/formations/${parsed.data.moduleCode}/${parsed.data.segmentCode}`);
  return { success: "Notes enregistrées." };
}
