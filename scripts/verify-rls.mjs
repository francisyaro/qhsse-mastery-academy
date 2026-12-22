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
  console.error("Variables Supabase manquantes.");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const suffix = Date.now();
const emailA = `rls-v10-a-${suffix}@example.com`;
const password = "RlsTestPassword2026!";

let idA;

function assert(cond, msg) {
  if (!cond) throw new Error(`ÉCHEC ASSERTION : ${msg}`);
  console.log(`✓ ${msg}`);
}

try {
  const { data: uA } = await admin.auth.admin.createUser({
    email: emailA,
    password,
    email_confirm: true,
    user_metadata: { full_name: "Diplômé Interne N1 Test" },
  });
  idA = uA.user.id;

  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  await clientA.auth.signInWithPassword({ email: emailA, password });

  // 1. Vérifier que les 15 modules Niveau 1 sont publiés
  const { data: pubMods } = await anon.from("modules").select("code").eq("status", "published");
  assert((pubMods ?? []).length === 15, `Catalogue V1.0 : 15 modules Niveau 1 publiés (${pubMods?.length})`);

  // 2. Certificat Niveau 1 refusé avant réussite de EXAM-N1-FINAL
  const { data: lvl1 } = await admin.from("academic_levels").select("id").eq("code", "N1").single();
  const { data: finalExam } = await admin.from("assessments").select("id").eq("code", "EXAM-N1-FINAL").single();

  const { error: earlyErr } = await clientA.rpc("issue_level_certificate", {
    p_level_id: lvl1.id,
    p_show_learner_name: false,
  });
  assert(Boolean(earlyErr), "SÉCURITÉ V1.0 : certificat Niveau 1 refusé avant réussite de EXAM-N1-FINAL");

  // 3. Passer EXAM-N1-FINAL côté serveur avec 100 %
  const { data: attId } = await clientA.rpc("start_assessment_attempt", { p_assessment_id: finalExam.id });
  const { data: attRow } = await admin.from("assessment_attempts").select("question_version_ids").eq("id", attId).single();
  const { data: keys } = await admin
    .from("question_answer_keys")
    .select("question_version_id, correct_answer")
    .in("question_version_id", attRow.question_version_ids);

  const ansMap = {};
  for (const k of keys ?? []) ansMap[k.question_version_id] = k.correct_answer;

  const { data: graded } = await clientA.rpc("submit_assessment_attempt", { p_attempt_id: attId, p_answers: ansMap });
  assert(graded?.passed === true, "EXAM-N1-FINAL réussi côté serveur (12/12)");

  // 4. Émission idempotente du Certificat Niveau 1 + vérification anonyme
  const { data: cert1, error: cErr1 } = await clientA.rpc("issue_level_certificate", {
    p_level_id: lvl1.id,
    p_show_learner_name: false,
  });
  const { data: cert2, error: cErr2 } = await clientA.rpc("issue_level_certificate", {
    p_level_id: lvl1.id,
    p_show_learner_name: false,
  });
  assert(!cErr1 && !cErr2 && cert1 === cert2, "IDEMPOTENCE V1.0 : Certificat Niveau 1 émis sans doublon");

  const { data: certRow } = await clientA.from("certificates").select("public_code").eq("id", cert1).single();
  const { data: pubCheck } = await anon.rpc("verify_certificate_public", { p_public_code: certRow.public_code });
  assert(
    pubCheck?.found === true && pubCheck?.status === "active" && pubCheck?.public_code?.startsWith("QMA-N1-"),
    "VÉRIFICATION PUBLIQUE V1.0 : Certificat Niveau 1 vérifié anonymement",
  );

  console.log("\nTOUS LES TESTS V1.0 (PARCOURS N1 COMPLET & CERTIFICAT DE NIVEAU) ONT RÉUSSI (5/5).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
}
