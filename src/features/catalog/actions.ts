"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";

const enrollSchema = z.object({
  moduleId: z.string().uuid(),
  moduleCode: z.string().min(1),
});

export async function enrollInModuleAction(formData: FormData): Promise<void> {
  const ctx = await requireAuthenticatedUser();
  const parsed = enrollSchema.safeParse({
    moduleId: formData.get("moduleId"),
    moduleCode: formData.get("moduleCode"),
  });

  if (!parsed.success) redirect("/espace/formations");

  const supabase = await createClient();
  await supabase.from("enrollments").upsert(
    {
      user_id: ctx.userId,
      module_id: parsed.data.moduleId,
      last_accessed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,module_id" },
  );

  revalidatePath("/espace");
  revalidatePath("/espace/formations");
  redirect(`/espace/formations/${parsed.data.moduleCode}`);
}
