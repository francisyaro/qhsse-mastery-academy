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
const emailA = `rls-v20-a-${suffix}@example.com`;
const emailB = `rls-v20-b-${suffix}@example.com`;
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

  // 1. 27 modules publiés (15 N1 + 6 N2 + 6 N3)
  const { data: pubMods } = await anon.from("modules").select("code").eq("status", "published");
  assert((pubMods ?? []).length === 27, `Catalogue V2.0 : 27 modules publiés (N1+N2+N3)`);

  // 2. Examens finaux N2 & N3 accessibles
  const { data: lvlExams } = await clientA
    .from("assessments")
    .select("code")
    .in("code", ["EXAM-N1-FINAL", "EXAM-N2-FINAL", "EXAM-N3-FINAL"]);
  assert((lvlExams ?? []).length === 3, "Examens finaux N1, N2 et N3 publiés et accessibles");

  // 3. Isolation RLS de professional_workshops entre A et B
  const { data: wB, error: wErr } = await clientB
    .from("professional_workshops")
    .insert({ user_id: idB, workshop_type: "risk_matrix", title: "Matrice confidentielle B", payload: { p: 3, g: 4 } })
    .select("id")
    .single();
  assert(!wErr && Boolean(wB?.id), "B peut enregistrer son atelier professionnel");

  const { data: aSeesWB } = await clientA.from("professional_workshops").select("*").eq("id", wB.id);
  assert((aSeesWB ?? []).length === 0, "RLS V2.0 : A ne peut pas lire les ateliers de B");

  console.log("\nTOUS LES TESTS V2.0 (N2/N3 + ATELIERS RLS) ONT RÉUSSI (4/4).");
} finally {
  if (idA) await admin.auth.admin.deleteUser(idA);
  if (idB) await admin.auth.admin.deleteUser(idB);
}
