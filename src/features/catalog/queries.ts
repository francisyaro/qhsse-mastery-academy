import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getPublicSupabaseEnv } from "@/lib/env";
import type { CompetencyTag, LearningObjective } from "@/features/reader/content-schema";
import { computeCompletionPercent } from "@/features/reader/content-schema";

export interface CatalogModuleSummary {
  id: string;
  code: string;
  title: string;
  summary: string;
  estimated_hours: number;
  status: string;
  confidence_level: string;
  version: number;
  prerequisites: string[];
  learning_objectives: LearningObjective[];
  expected_competencies: CompetencyTag[];
}

export interface LearnerEnrollmentSummary {
  moduleId: string;
  moduleCode: string;
  moduleTitle: string;
  enrolledAt: string;
  lastAccessedAt: string;
  lastSegmentCode: string | null;
  totalSegments: number;
  readSegments: number;
  percent: number;
}

export async function listPublishedModules(): Promise<CatalogModuleSummary[]> {
  if (!getPublicSupabaseEnv()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("modules")
    .select(
      "id, code, title, summary, estimated_hours, status, confidence_level, version, prerequisites, learning_objectives, expected_competencies",
    )
    .eq("status", "published")
    .order("sort_order", { ascending: true });

  return (data ?? []) as CatalogModuleSummary[];
}

export async function listLearnerEnrollments(userId: string): Promise<LearnerEnrollmentSummary[]> {
  if (!getPublicSupabaseEnv()) return [];
  const supabase = await createClient();

  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("module_id, enrolled_at, last_accessed_at, last_segment_id")
    .eq("user_id", userId)
    .order("last_accessed_at", { ascending: false });

  if (!enrollments || enrollments.length === 0) return [];

  const moduleIds = enrollments.map((e) => e.module_id);
  const [{ data: modules }, { data: chapters }, { data: progress }] = await Promise.all([
    supabase.from("modules").select("id, code, title").in("id", moduleIds),
    supabase.from("chapters").select("id, module_id").in("module_id", moduleIds).eq("status", "published"),
    supabase.from("learner_progress").select("segment_id, status").eq("user_id", userId),
  ]);

  const chapterIds = (chapters ?? []).map((c) => c.id);
  const { data: segments } =
    chapterIds.length > 0
      ? await supabase
          .from("segments")
          .select("id, code, chapter_id")
          .in("chapter_id", chapterIds)
          .eq("status", "published")
      : { data: [] };

  const moduleById = new Map((modules ?? []).map((m) => [m.id, m]));
  const chapterToModule = new Map((chapters ?? []).map((c) => [c.id, c.module_id]));
  const segmentCodeById = new Map((segments ?? []).map((s) => [s.id, s.code]));
  const readSet = new Set(
    (progress ?? [])
      .filter((p) => p.status === "read" || p.status === "mastered")
      .map((p) => p.segment_id),
  );

  const countsByModule = new Map<string, { total: number; read: number }>();
  for (const seg of segments ?? []) {
    const mId = chapterToModule.get(seg.chapter_id);
    if (!mId) continue;
    const entry = countsByModule.get(mId) ?? { total: 0, read: 0 };
    entry.total++;
    if (readSet.has(seg.id)) entry.read++;
    countsByModule.set(mId, entry);
  }

  return enrollments
    .map((e) => {
      const mod = moduleById.get(e.module_id);
      if (!mod) return null;
      const counts = countsByModule.get(e.module_id) ?? { total: 0, read: 0 };
      return {
        moduleId: e.module_id,
        moduleCode: mod.code,
        moduleTitle: mod.title,
        enrolledAt: e.enrolled_at,
        lastAccessedAt: e.last_accessed_at,
        lastSegmentCode: e.last_segment_id ? (segmentCodeById.get(e.last_segment_id) ?? null) : null,
        totalSegments: counts.total,
        readSegments: counts.read,
        percent: computeCompletionPercent(counts.read, counts.total),
      };
    })
    .filter((x): x is LearnerEnrollmentSummary => x !== null);
}
