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

  const { data: mod } = await admin.from("modules").select("id").eq("code", "QHSSE-101").single();
  const { data: seg } = await admin.from("segments").select("id").eq("code", "QHSSE-101-C01-S01").single();
  assert(Boolean(mod?.id && seg?.id), "Modules et segments V0.2 présents en base");

  // Données privées de B
  await admin.from("learner_preferences").insert({
    user_id: idB,
    academic_level: "bac_plus_3",
    weekly_hours: 20,
    goals: ["Secret B"],
    interest_domains: ["Qualité (ISO 9001)"],
  });
  await admin.from("enrollments").insert({ user_id: idB, module_id: mod.id, last_segment_id: seg.id });
  await admin.from("learner_progress").insert({ user_id: idB, segment_id: seg.id, status: "read" });
  await admin.from("learner_notes").insert({ user_id: idB, segment_id: seg.id, content: "Note secrète de B" });
  await admin.from("bookmarks").insert({ user_id: idB, segment_id: seg.id });

  // Connexion en tant que A (clé publique anon)
  const clientA = createClient(url, anonKey, { auth: { persistSession: false } });
  const { error: signInErr } = await clientA.auth.signInWithPassword({ email: emailA, password });
  assert(!signInErr, "Connexion utilisateur A réussie");

  // V0.1 checks
  const { data: otherProfile } = await clientA.from("profiles").select("*").eq("id", idB);
  assert((otherProfile ?? []).length === 0, "RLS V0.1 : A ne peut pas lire le profil de B");

  const { error: directRoleErr } = await clientA.from("user_roles").insert({ user_id: idA, role_code: "admin" });
  assert(Boolean(directRoleErr), "RLS V0.1 : escalade user_roles refusée");

  // V0.2 checks — A peut lire les modules publiés et écrire ses propres progrès/notes
  const { data: pubMods } = await clientA.from("modules").select("code");
  assert((pubMods ?? []).length >= 3, "RLS V0.2 : A peut lire les 3 modules publiés");

  const { error: ownNoteErr } = await clientA
    .from("learner_notes")
    .upsert({ user_id: idA, segment_id: seg.id, content: "Note de A" }, { onConflict: "user_id,segment_id" });
  assert(!ownNoteErr, "RLS V0.2 : A peut enregistrer ses propres notes");

  // Isolation V0.2 : A ne voit RIEN des enrollments, progress, notes, bookmarks de B
  const { data: enrB } = await clientA.from("enrollments").select("*").eq("user_id", idB);
  assert((enrB ?? []).length === 0, "RLS V0.2 : A ne peut pas lire les inscriptions de B");

  const { data: progB } = await clientA.from("learner_progress").select("*").eq("user_id", idB);
  assert((progB ?? []).length === 0, "RLS V0.2 : A ne peut pas lire la progression de B");

  const { data: notesB } = await clientA.from("learner_notes").select("*").eq("user_id", idB);
  assert((notesB ?? []).length === 0, "RLS V0.2 : A ne peut pas lire les notes de B");

  const { data: bmB } = await clientA.from("bookmarks").select("*").eq("user_id", idB);
  assert((bmB ?? []).length === 0, "RLS V0.2 : A ne peut pas lire les favoris de B");

  // Protection admin V0.2 : A ne peut PAS modifier le statut d'un module
  const { data: modUpdate } = await clientA
    .from("modules")
    .update({ status: "draft" })
    .eq("id", mod.id)
    .select("id");
  assert((modUpdate ?? []).length === 0, "RLS V0.2 : un apprenant ne peut pas modifier un module");

  console.log("\nTOUS LES TESTS RLS V0.1 + V0.2 ONT RÉUSSI (11/11).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
