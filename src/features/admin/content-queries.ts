import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface AdminModuleItem {
  id: string;
  code: string;
  title: string;
  status: string;
  version: number;
  confidence_level: string;
  production_mode: string;
  chapterCount: number;
  segmentCount: number;
}

export async function listAdminContentOverview(): Promise<AdminModuleItem[]> {
  const supabase = await createClient();
  const [{ data: modules }, { data: chapters }, { data: segments }] = await Promise.all([
    supabase
      .from("modules")
      .select("id, code, title, status, version, confidence_level, production_mode")
      .order("sort_order", { ascending: true }),
    supabase.from("chapters").select("id, module_id"),
    supabase.from("segments").select("id, chapter_id"),
  ]);

  const chapByModule = new Map<string, string[]>();
  for (const c of chapters ?? []) {
    const arr = chapByModule.get(c.module_id) ?? [];
    arr.push(c.id);
    chapByModule.set(c.module_id, arr);
  }

  const segCountByChap = new Map<string, number>();
  for (const s of segments ?? []) {
    segCountByChap.set(s.chapter_id, (segCountByChap.get(s.chapter_id) ?? 0) + 1);
  }

  return (modules ?? []).map((m) => {
    const chaps = chapByModule.get(m.id) ?? [];
    const segCount = chaps.reduce((acc, cId) => acc + (segCountByChap.get(cId) ?? 0), 0);
    return {
      ...m,
      chapterCount: chaps.length,
      segmentCount: segCount,
    };
  });
}
