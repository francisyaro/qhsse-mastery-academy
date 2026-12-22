import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { contentBlocksSchema } from "../src/features/reader/content-schema.ts";
import { QHSSE_101 } from "../src/content/v02/qhsse-101.ts";
import { QHSSE_102 } from "../src/content/v02/qhsse-102.ts";
import { QHSSE_103 } from "../src/content/v02/qhsse-103.ts";
import { V02_GLOSSARY, V02_REFERENCES } from "../src/content/v02/references.ts";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && m[1] && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Variables Supabase manquantes dans .env.local");
  process.exit(1);
}

const modules = [QHSSE_101, QHSSE_102, QHSSE_103];

// 1. Validation Zod stricte de tous les blocs de contenu avant écriture
for (const mod of modules) {
  for (const chap of mod.chapters) {
    for (const seg of chap.segments) {
      contentBlocksSchema.parse(seg.contentBlocks);
    }
  }
}
console.log("✓ Validation Zod de tous les segments réussie.");

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const now = new Date().toISOString();

// 2. Références bibliographiques
const refIdByCode = new Map<string, string>();
for (const ref of V02_REFERENCES) {
  const { data, error } = await supabase
    .from("source_references")
    .upsert(ref, { onConflict: "code" })
    .select("id, code")
    .single();
  if (error) throw error;
  refIdByCode.set(data.code, data.id);
}
console.log(`✓ ${refIdByCode.size} références institutionnelles synchronisées.`);

// 3. Glossaire
for (const term of V02_GLOSSARY) {
  const { error } = await supabase.from("glossary_terms").upsert(term, { onConflict: "term" });
  if (error) throw error;
}
console.log(`✓ ${V02_GLOSSARY.length} termes du glossaire synchronisés.`);

// 4. Hiérarchie académique : Parcours -> Niveau 1 -> Semestre 1 -> UE01
const { data: lp, error: lpErr } = await supabase
  .from("learning_paths")
  .upsert(
    {
      code: "PARCOURS-QHSSE",
      title: "Parcours complet QHSSE Mastery Academy",
      description:
        "Parcours progressif interne d'autoformation QHSSE (volume indicatif configurable : 2 400 h). Ne constitue pas un diplôme universitaire.",
      estimated_hours: 2400,
      status: "published",
      published_at: now,
    },
    { onConflict: "code" },
  )
  .select("id")
  .single();
if (lpErr) throw lpErr;

const { data: lvl1, error: lvlErr } = await supabase
  .from("academic_levels")
  .upsert(
    {
      learning_path_id: lp.id,
      code: "N1",
      title: "Niveau 1 — Fondamentaux QHSSE",
      internal_reference: "Niveau pédagogique interne inspiré L1",
      description:
        "Socle disciplinaire QHSSE : introduction, dangers/risques/prévention, santé et sécurité au travail, sciences fondamentales et méthodologie.",
      sort_order: 1,
      estimated_hours: 400,
      status: "published",
    },
    { onConflict: "code" },
  )
  .select("id")
  .single();
if (lvlErr) throw lvlErr;

const { data: sem1, error: semErr } = await supabase
  .from("semesters")
  .upsert(
    {
      level_id: lvl1.id,
      code: "N1-S1",
      title: "Semestre 1 — Socle QHSSE",
      sort_order: 1,
    },
    { onConflict: "code" },
  )
  .select("id")
  .single();
if (semErr) throw semErr;

const { data: ue01, error: ueErr } = await supabase
  .from("teaching_units")
  .upsert(
    {
      semester_id: sem1.id,
      code: "N1-S1-UE01",
      title: "UE01 — Découverte QHSSE et prévention",
      description: "Les trois modules exemplaires de la version V0.2.",
      sort_order: 1,
    },
    { onConflict: "code" },
  )
  .select("id")
  .single();
if (ueErr) throw ueErr;

// 5. Modules, chapitres, segments, liens références et ressources
let totalChapters = 0;
let totalSegments = 0;

for (let mIdx = 0; mIdx < modules.length; mIdx++) {
  const mod = modules[mIdx]!;
  const { data: modRow, error: modErr } = await supabase
    .from("modules")
    .upsert(
      {
        teaching_unit_id: ue01.id,
        code: mod.code,
        title: mod.title,
        summary: mod.summary,
        prerequisites: mod.prerequisites,
        learning_objectives: mod.learningObjectives,
        expected_competencies: mod.expectedCompetencies,
        estimated_hours: mod.estimatedHours,
        sort_order: mIdx + 1,
        status: "published",
        confidence_level: mod.confidenceLevel,
        production_mode: "ai_assisted",
        published_at: now,
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();
  if (modErr) throw modErr;

  for (const refCode of mod.referenceCodes) {
    const refId = refIdByCode.get(refCode);
    if (refId) {
      await supabase
        .from("module_references")
        .upsert({ module_id: modRow.id, reference_id: refId }, { onConflict: "module_id,reference_id" });
    }
  }

  // Ressources complémentaires (idempotent via delete + insert par module)
  await supabase.from("resources").delete().eq("module_id", modRow.id);
  if (mod.resources.length > 0) {
    const { error: resErr } = await supabase.from("resources").insert(
      mod.resources.map((r) => ({
        module_id: modRow.id,
        title: r.title,
        resource_type: r.resourceType,
        issuer: r.issuer,
        url: r.url,
        description: r.description,
        license_note: r.licenseNote,
      })),
    );
    if (resErr) throw resErr;
  }

  for (let cIdx = 0; cIdx < mod.chapters.length; cIdx++) {
    const chap = mod.chapters[cIdx]!;
    totalChapters++;
    const { data: chapRow, error: chapErr } = await supabase
      .from("chapters")
      .upsert(
        {
          module_id: modRow.id,
          code: chap.code,
          title: chap.title,
          summary: chap.summary,
          sort_order: cIdx + 1,
          status: "published",
        },
        { onConflict: "code" },
      )
      .select("id")
      .single();
    if (chapErr) throw chapErr;

    for (let sIdx = 0; sIdx < chap.segments.length; sIdx++) {
      const seg = chap.segments[sIdx]!;
      totalSegments++;
      const { error: segErr } = await supabase.from("segments").upsert(
        {
          chapter_id: chapRow.id,
          code: seg.code,
          title: seg.title,
          objective: seg.objective,
          bloom_level: seg.bloomLevel,
          estimated_minutes: seg.estimatedMinutes,
          content_blocks: seg.contentBlocks,
          synthesis: seg.synthesis,
          sort_order: sIdx + 1,
          status: "published",
          confidence_level: seg.confidenceLevel,
          production_mode: "ai_assisted",
          published_at: now,
        },
        { onConflict: "code" },
      );
      if (segErr) throw segErr;
    }
  }
}

console.log(
  `✓ Seed V0.2 terminé : ${modules.length} modules, ${totalChapters} chapitres, ${totalSegments} segments publiés.`,
);
