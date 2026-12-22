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

if (!url || !anonKey || !serviceKey) {
  console.error("Variables Supabase manquantes dans .env.local");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const suffix = Date.now();
const emailA = `rls-test-a-${suffix}@example.com`;
const emailB = `rls-test-b-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;
let idB;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA, error: eA } = await admin.auth.admin.createUser({
    email: emailA,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Test User A" },
  });
  if (eA || !uA.user) throw eA;
  idA = uA.user.id;

  const { data: uB, error: eB } = await admin.auth.admin.createUser({
    email: emailB,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Test User B" },
  });
  if (eB || !uB.user) throw eB;
  idB = uB.user.id;

  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  const clientB = createClient(url, anonKey, { auth: { persistSession: false } });
  await clientA.auth.signInWithPassword({ email: emailA, password });
  await clientB.auth.signInWithPassword({ email: emailB, password });

  // 1. V0.3 CRITIQUE : un apprenant NE PEUT JAMAIS lire question_answer_keys
  const { data: leakedKeys } = await clientA.from("question_answer_keys").select("*");
  assert((leakedKeys ?? []).length === 0, "SÉCURITÉ V0.3 : question_answer_keys totalement inaccessible aux apprenants");

  // 2. Démarrer une tentative côté serveur sur EVAL-QHSSE-101-S01
  const { data: assess } = await clientA
    .from("assessments")
    .select("id")
    .eq("code", "EVAL-QHSSE-101-S01")
    .single();
  assert(Boolean(assess?.id), "Évaluation EVAL-QHSSE-101-S01 accessible");

  const { data: attemptId, error: startErr } = await clientA.rpc("start_assessment_attempt", {
    p_assessment_id: assess.id,
  });
  assert(!startErr && Boolean(attemptId), "start_assessment_attempt crée une tentative côté serveur");

  // 3. B ne peut PAS voir la tentative de A ni la soumettre
  const { data: bSeesA } = await clientB.from("assessment_attempts").select("*").eq("id", attemptId);
  assert((bSeesA ?? []).length === 0, "RLS V0.3 : B ne peut pas lire la tentative de A");

  const { error: bSubmitErr } = await clientB.rpc("submit_assessment_attempt", {
    p_attempt_id: attemptId,
    p_answers: {},
  });
  assert(Boolean(bSubmitErr), "SÉCURITÉ V0.3 : B ne peut pas soumettre la tentative de A");

  // 4. A soumet une réponse fausse -> échec + plan de remédiation généré côté serveur
  const { data: submitRes, error: submitErr } = await clientA.rpc("submit_assessment_attempt", {
    p_attempt_id: attemptId,
    p_answers: {},
  });
  assert(!submitErr && submitRes?.passed === false, "Correction serveur : échec détecté sur réponses vides");
  assert(Array.isArray(submitRes?.remediation_plan) && submitRes.remediation_plan.length > 0, "Remédiation déclenchée automatiquement en cas d'échec");

  // 5. Anti double-soumission
  const { error: dupErr } = await clientA.rpc("submit_assessment_attempt", {
    p_attempt_id: attemptId,
    p_answers: {},
  });
  assert(Boolean(dupErr), "SÉCURITÉ V0.3 : double soumission bloquée côté serveur");

  // 6. A ne peut PAS falsifier son score directement
  const { data: falsified } = await clientA
    .from("assessment_attempts")
    .update({ passed: true, score_ratio: 1 })
    .eq("id", attemptId)
    .select("id");
  assert((falsified ?? []).length === 0, "SÉCURITÉ V0.3 : l'apprenant ne peut pas modifier son résultat");

  console.log("\nTOUS LES TESTS SÉCURITÉ & RLS V0.3 ONT RÉUSSI (8/8).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
