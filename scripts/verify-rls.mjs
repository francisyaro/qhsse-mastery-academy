import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) process.exit(1);

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const suffix = Date.now();
const emailA = `rls-v30-a-${suffix}@example.com`;
const emailB = `rls-v30-b-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;
let idB;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA } = await admin.auth.admin.createUser({ email: emailA, password, email_confirm: true });
  const { data: uB } = await admin.auth.admin.createUser({ email: emailB, password, email_confirm: true });
  idA = uA.user.id;
  idB = uB.user.id;

  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  const clientB = createClient(url, anonKey, { auth: { persistSession: false } });
  await clientA.auth.signInWithPassword({ email: emailA, password });
  await clientB.auth.signInWithPassword({ email: emailB, password });

  // 1. 35 modules publiés (N1 à N5)
  const { data: pubMods } = await anon.from("modules").select("code").eq("status", "published");
  assert((pubMods ?? []).length === 35, `Catalogue V3.0 : 35 modules publiés (N1→N5, trouvé ${(pubMods ?? []).length})`);

  // 2. 5 examens finaux de niveau publiés
  const { data: lvlExams } = await clientA
    .from("assessments")
    .select("code")
    .in("code", ["EXAM-N1-FINAL", "EXAM-N2-FINAL", "EXAM-N3-FINAL", "EXAM-N4-FINAL", "EXAM-N5-FINAL"]);
  assert((lvlExams ?? []).length === 5, "Examens finaux N1 à N5 publiés et accessibles");

  // 3. simulation_answer_keys inaccessible aux apprenants
  const { data: leakedKeys } = await clientA.from("simulation_answer_keys").select("*");
  assert((leakedKeys ?? []).length === 0, "RLS V3.0 : simulation_answer_keys totalement inaccessible aux apprenants");

  // 4. Soumission et correction serveur d'une simulation (SIM-CHANTIER-01)
  const { data: sim } = await clientA.from("simulations").select("id").eq("code", "SIM-CHANTIER-01").single();
  const { data: scs } = await clientA
    .from("simulation_scenarios")
    .select("id, step_order")
    .eq("simulation_id", sim.id);
  const decisions = Object.fromEntries((scs ?? []).map((s) => [s.id, "a"]));
  const { data: simRes, error: simErr } = await clientA.rpc("submit_simulation_attempt", {
    p_simulation_id: sim.id,
    p_decisions: decisions,
  });
  assert(!simErr && simRes?.passed === true && Number(simRes?.score_ratio) === 1, "RPC submit_simulation_attempt corrige et valide côté serveur (100 %)");

  // 5. Isolation RLS de simulation_attempts et professional_projects entre A et B
  const { data: bSeesSimA } = await clientB.from("simulation_attempts").select("*").eq("id", simRes.attempt_id);
  assert((bSeesSimA ?? []).length === 0, "RLS V3.0 : B ne peut pas lire les tentatives de simulation de A");

  const { data: pB, error: pErr } = await clientB
    .from("professional_projects")
    .insert({
      user_id: idB,
      project_type: "applied_research",
      title: "Rapport confidentiel B",
      problem_statement: "Problématique de test RLS confidentielle",
      objectives: "Objectif test",
      methodology: "Méthodologie test",
    })
    .select("id")
    .single();
  assert(!pErr && Boolean(pB?.id), "B peut enregistrer son projet de recherche appliquée");

  const { data: aSeesPB } = await clientA.from("professional_projects").select("*").eq("id", pB.id);
  assert((aSeesPB ?? []).length === 0, "RLS V3.0 : A ne peut pas lire les projets de recherche de B");

  console.log("\nTOUS LES TESTS V3.0 (MASTER N4/N5 + LABO VIRTUEL + RLS) ONT RÉUSSI (7/7).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
