import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { QHSSE_101 } from "../src/content/v02/qhsse-101.ts";
import { QHSSE_102 } from "../src/content/v02/qhsse-102.ts";
import { QHSSE_103 } from "../src/content/v02/qhsse-103.ts";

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
  console.error("Variables Supabase manquantes.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });
const { data: mods } = await supabase.from("modules").select("id, code");
const modIdByCode = new Map((mods ?? []).map((m) => [m.code, m.id]));

const DOMAIN_BY_MOD: Record<string, string> = {
  "QHSSE-101": "Fondamentaux QHSSE",
  "QHSSE-102": "Dangers, risques & prévention",
  "QHSSE-103": "Santé & sécurité au travail",
};

const compIdByCode = new Map<string, string>();

for (const mod of [QHSSE_101, QHSSE_102, QHSSE_103]) {
  const modId = modIdByCode.get(mod.code);
  if (!modId) throw new Error(`Module introuvable : ${mod.code}`);

  for (const comp of mod.expectedCompetencies) {
    const { data: row, error } = await supabase
      .from("competencies")
      .upsert(
        {
          code: comp.code,
          title: comp.label,
          description: `Compétence associée au module ${mod.code} (${mod.title}).`,
          domain: DOMAIN_BY_MOD[mod.code] ?? "QHSSE",
          nature: comp.nature,
          is_critical: comp.code === "COMP-Q102-1" || comp.code === "COMP-Q102-2",
        },
        { onConflict: "code" },
      )
      .select("id, code")
      .single();
    if (error) throw error;
    compIdByCode.set(row.code, row.id);

    await supabase
      .from("module_competencies")
      .upsert({ module_id: modId, competency_id: row.id }, { onConflict: "module_id,competency_id" });
  }
}

// Prérequis logiques entre compétences
const prereqs: [string, string][] = [
  ["COMP-Q102-1", "COMP-Q101-1"],
  ["COMP-Q102-2", "COMP-Q102-1"],
  ["COMP-Q103-1", "COMP-Q101-1"],
  ["COMP-Q103-2", "COMP-Q103-1"],
];

for (const [cCode, pCode] of prereqs) {
  const cid = compIdByCode.get(cCode);
  const pid = compIdByCode.get(pCode);
  if (cid && pid) {
    await supabase
      .from("competency_prerequisites")
      .upsert({ competency_id: cid, prerequisite_id: pid }, { onConflict: "competency_id,prerequisite_id" });
  }
}

console.log(`✓ Seed V0.4 terminé : ${compIdByCode.size} compétences et ${prereqs.length} liens de prérequis synchronisés.`);
