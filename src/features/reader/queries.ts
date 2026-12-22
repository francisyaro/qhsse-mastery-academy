import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  contentBlocksSchema,
  type CompetencyTag,
  type ContentBlock,
  type LearningObjective,
} from "./content-schema";

export interface OutlineSegment {
  id: string;
  code: string;
  title: string;
  estimated_minutes: number;
  bloom_level: number;
  sort_order: number;
}

export interface OutlineChapter {
  id: string;
  code: string;
  title: string;
  summary: string;
  sort_order: number;
  segments: OutlineSegment[];
}

export interface SourceReferenceItem {
  id: string;
  code: string;
  title: string;
  issuer: string;
  url: string;
  published_year: string | null;
  document_version: string | null;
  license_note: string;
  confidence_level: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  resource_type: string;
  issuer: string;
  url: string;
  description: string;
  license_note: string;
}

export interface GlossaryItem {
  id: string;
  term: string;
  english_term: string | null;
  definition: string;
  domain: string;
  source_code: string | null;
}

export interface ModuleOutlineData {
  module: {
    id: string;
    code: string;
    title: string;
    summary: string;
    prerequisites: string[];
    learning_objectives: LearningObjective[];
    expected_competencies: CompetencyTag[];
    estimated_hours: number;
    version: number;
    status: string;
    confidence_level: string;
    author_label: string;
  };
  chapters: OutlineChapter[];
  flatSegments: OutlineSegment[];
  progressBySegmentId: Record<string, string>;
  bookmarkedSegmentIds: string[];
  enrolled: boolean;
  lastSegmentCode: string | null;
  references: SourceReferenceItem[];
  resources: ResourceItem[];
}

export async function getModuleWithOutline(
  moduleCode: string,
  userId: string,
): Promise<ModuleOutlineData | null> {
  const supabase = await createClient();

  const { data: mod } = await supabase
    .from("modules")
    .select(
      "id, code, title, summary, prerequisites, learning_objectives, expected_competencies, estimated_hours, version, status, confidence_level, author_label",
    )
    .eq("code", moduleCode)
    .maybeSingle();

  if (!mod) return null;

  const [{ data: chapters }, { data: enrollment }, { data: modRefs }, { data: resources }] =
    await Promise.all([
      supabase
        .from("chapters")
        .select("id, code, title, summary, sort_order")
        .eq("module_id", mod.id)
        .eq("status", "published")
        .order("sort_order", { ascending: true }),
      supabase
        .from("enrollments")
        .select("id, last_segment_id")
        .eq("user_id", userId)
        .eq("module_id", mod.id)
        .maybeSingle(),
      supabase.from("module_references").select("reference_id").eq("module_id", mod.id),
      supabase
        .from("resources")
        .select("id, title, resource_type, issuer, url, description, license_note")
        .eq("module_id", mod.id),
    ]);

  const chapterIds = (chapters ?? []).map((c) => c.id);
  const { data: segments } =
    chapterIds.length > 0
      ? await supabase
          .from("segments")
          .select("id, chapter_id, code, title, estimated_minutes, bloom_level, sort_order")
          .in("chapter_id", chapterIds)
          .eq("status", "published")
          .order("sort_order", { ascending: true })
      : { data: [] };

  const segmentIds = (segments ?? []).map((s) => s.id);
  const refIds = (modRefs ?? []).map((r) => r.reference_id);

  const [{ data: progressRows }, { data: bookmarkRows }, { data: references }] = await Promise.all([
    segmentIds.length > 0
      ? supabase
          .from("learner_progress")
          .select("segment_id, status")
          .eq("user_id", userId)
          .in("segment_id", segmentIds)
      : Promise.resolve({ data: [] }),
    segmentIds.length > 0
      ? supabase
          .from("bookmarks")
          .select("segment_id")
          .eq("user_id", userId)
          .in("segment_id", segmentIds)
      : Promise.resolve({ data: [] }),
    refIds.length > 0
      ? supabase
          .from("source_references")
          .select("id, code, title, issuer, url, published_year, document_version, license_note, confidence_level")
          .in("id", refIds)
          .order("code")
      : Promise.resolve({ data: [] }),
  ]);

  const segsByChapter = new Map<string, OutlineSegment[]>();
  for (const s of segments ?? []) {
    const arr = segsByChapter.get(s.chapter_id) ?? [];
    arr.push({
      id: s.id,
      code: s.code,
      title: s.title,
      estimated_minutes: s.estimated_minutes,
      bloom_level: s.bloom_level,
      sort_order: s.sort_order,
    });
    segsByChapter.set(s.chapter_id, arr);
  }

  const outlineChapters: OutlineChapter[] = (chapters ?? []).map((c) => ({
    ...c,
    segments: segsByChapter.get(c.id) ?? [],
  }));

  const flatSegments = outlineChapters.flatMap((c) => c.segments);
  const lastSeg = enrollment?.last_segment_id
    ? flatSegments.find((s) => s.id === enrollment.last_segment_id)
    : undefined;

  const progressBySegmentId: Record<string, string> = {};
  for (const p of progressRows ?? []) {
    progressBySegmentId[p.segment_id] = p.status;
  }

  return {
    module: {
      ...mod,
      learning_objectives: (mod.learning_objectives ?? []) as LearningObjective[],
      expected_competencies: (mod.expected_competencies ?? []) as CompetencyTag[],
    },
    chapters: outlineChapters,
    flatSegments,
    progressBySegmentId,
    bookmarkedSegmentIds: (bookmarkRows ?? []).map((b) => b.segment_id),
    enrolled: Boolean(enrollment),
    lastSegmentCode: lastSeg?.code ?? flatSegments[0]?.code ?? null,
    references: (references ?? []) as SourceReferenceItem[],
    resources: (resources ?? []) as ResourceItem[],
  };
}

export async function getSegmentDetail(segmentCode: string, userId: string, moduleId: string) {
  const supabase = await createClient();
  const { data: seg } = await supabase
    .from("segments")
    .select(
      "id, chapter_id, code, title, objective, bloom_level, estimated_minutes, content_blocks, synthesis, version, status, confidence_level",
    )
    .eq("code", segmentCode)
    .maybeSingle();

  if (!seg) return null;

  const parsedBlocks = contentBlocksSchema.safeParse(seg.content_blocks);
  const blocks: ContentBlock[] = parsedBlocks.success ? parsedBlocks.data : [];

  const now = new Date().toISOString();

  // Enregistrement automatique de la reprise de lecture et de la consultation
  await Promise.all([
    supabase.from("enrollments").upsert(
      {
        user_id: userId,
        module_id: moduleId,
        last_segment_id: seg.id,
        last_accessed_at: now,
      },
      { onConflict: "user_id,module_id" },
    ),
    supabase.from("learner_progress").upsert(
      {
        user_id: userId,
        segment_id: seg.id,
        last_accessed_at: now,
      },
      { onConflict: "user_id,segment_id", ignoreDuplicates: true },
    ),
  ]);

  const [{ data: note }, { data: glossary }] = await Promise.all([
    supabase
      .from("learner_notes")
      .select("content, updated_at")
      .eq("user_id", userId)
      .eq("segment_id", seg.id)
      .maybeSingle(),
    supabase
      .from("glossary_terms")
      .select("id, term, english_term, definition, domain, source_code")
      .order("term"),
  ]);

  return {
    segment: { ...seg, blocks },
    noteContent: note?.content ?? "",
    glossary: (glossary ?? []) as GlossaryItem[],
  };
}

export async function listGlossaryTerms(): Promise<GlossaryItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("glossary_terms")
    .select("id, term, english_term, definition, domain, source_code")
    .order("term");
  return (data ?? []) as GlossaryItem[];
}
