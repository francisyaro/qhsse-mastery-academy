import Link from "next/link";
import { Building2, Users, AlertTriangle, ClipboardList, FlaskConical, FileText } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/auth/session";

const UNITS = [
  {
    name: "Unité 1 — Chaudronnerie & Dégraissage",
    headcount: "48 opérateurs",
    hazards: "Bruit > 85 dB(A), vapeurs de solvants, manutention lourde, pont roulant",
    status: "Vigilance renforcée",
  },
  {
    name: "Unité 2 — Stockage & Utilités chimiques",
    headcount: "22 techniciens",
    hazards: "Produits inflammables (zones ATEX 1/2), rétentions, chargement/déchargement",
    status: "Risque majeur (HAZOP/LOPA)",
  },
  {
    name: "Unité 3 — Centrale thermique d'appoint",
    headcount: "18 opérateurs",
    hazards: "Haute tension, consignation LOTO, contrainte thermique, bruit",
    status: "Sous-traitance maintenance",
  },
  {
    name: "Unité 4 — Logistique & Chantiers externes",
    headcount: "32 conducteurs & monteurs",
    hazards: "Coactivité engins/piétons, travaux en hauteur, tranchées BTP",
    status: "Plans de prévention actifs",
  },
];

const INDICATORS = [
  { label: "Effectif fictif total", value: "120 salariés + 35 sous-traitants" },
  { label: "Taux de fréquence (TF simulé)", value: "18,4 (objectif interne < 10)" },
  { label: "Actions critiques en retard", value: "7 actions (LOTO, captage, garde-corps)" },
  { label: "Dernier exercice de crise", value: "Il y a 16 mois (hors cible annuelle)" },
];

const MISSIONS = [
  {
    role: "1. Stagiaire QHSSE (Niveau 1)",
    mission: "Identifier les dangers de base dans les 4 unités et mettre à jour le glossaire sécurité.",
    href: "/espace/formations",
    cta: "Consulter les modules N1",
  },
  {
    role: "2. Technicien QHSSE (Niveau 2)",
    mission: "Réaliser l'inspection chantier et interpréter les mesurages bruit/solvants de l'Unité 1.",
    href: "/espace/laboratoire",
    cta: "Lancer SIM-CHANTIER-01 / SIM-HYGIENE-01",
  },
  {
    role: "3. Chargé QHSSE (Niveau 3)",
    mission: "Construire la matrice de risques, l'arbre des causes et le plan d'action annuel de FTIE.",
    href: "/espace/ateliers",
    cta: "Ouvrir les ateliers professionnels",
  },
  {
    role: "4. Responsable / Manager QHSSE (Niveau 4)",
    mission: "Conduire l'audit interne ISO 45001 (LOTO & sous-traitance) et piloter la cellule de crise.",
    href: "/espace/laboratoire",
    cta: "Lancer SIM-AUDIT-01 / SIM-CRISE-01",
  },
  {
    role: "5. Expert Procédés & Consultant (Niveau 5)",
    mission: "Rédiger une étude HAZOP/LOPA ou un rapport d'expertise de recherche appliquée pour la DG.",
    href: "/espace/recherche",
    cta: "Ouvrir l'espace Recherche appliquée",
  },
];

export default async function EntrepriseVirtuellePage() {
  await requireAuthenticatedUser();

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-900 dark:text-amber-200">
        <strong>Entreprise strictement fictive (données simulées) :</strong> FasoTech Industrie &amp;
        Énergie (FTIE) est un scénario pédagogique fil conducteur conçu pour relier les niveaux N1 à N5.
        Les résultats obtenus sur FTIE attestent de compétences simulées et ne remplacent pas une
        expérience industrielle réelle.
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
            <Building2 className="h-4 w-4" />
            QHSSE Virtual Company (V3.4)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            FasoTech Industrie &amp; Énergie (FTIE)
          </h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Entreprise industrielle fictive multisite (mécanique, utilités chimiques, énergie et chantiers)
            permettant de progresser du rôle de Stagiaire QHSSE à celui de Manager et Consultant.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/espace/laboratoire"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
          >
            <FlaskConical className="h-3.5 w-3.5" />
            Simulations FTIE
          </Link>
          <Link
            href="/espace/recherche"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-accent"
          >
            <FileText className="h-3.5 w-3.5" />
            Rédiger un rapport
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {INDICATORS.map((ind) => (
          <div key={ind.label} className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{ind.label}</p>
            <p className="mt-1 text-sm font-semibold">{ind.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <AlertTriangle className="h-4 w-4 text-primary" />
          Installations et registre simplifié des risques critiques
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {UNITS.map((u) => (
            <div key={u.name} className="rounded-lg border border-border bg-card p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{u.name}</h3>
                <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {u.headcount}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                <strong>Dangers clés :</strong> {u.hazards}
              </p>
              <p className="text-xs font-medium text-primary">Statut : {u.status}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Users className="h-4 w-4 text-primary" />
          Organigramme simplifié (personnel fictif)
        </h2>
        <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          <ul className="grid gap-2 sm:grid-cols-2">
            <li>• <strong>Direction Générale :</strong> A. Ouédraogo (sponsor politique QHSSE)</li>
            <li>• <strong>Direction Technique &amp; Maintenance :</strong> M. Kaboré (interlocuteur LOTO / ATEX)</li>
            <li>• <strong>Direction Production :</strong> S. Traoré (arbitrages délais / sécurité)</li>
            <li>• <strong>Pôle QHSSE :</strong> Vous évoluez de Stagiaire à Consultant selon votre niveau validé.</li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <ClipboardList className="h-4 w-4 text-primary" />
          Progression des missions dans FTIE
        </h2>
        <div className="space-y-2.5">
          {MISSIONS.map((m) => (
            <div
              key={m.role}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4"
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold">{m.role}</p>
                <p className="text-xs text-muted-foreground">{m.mission}</p>
              </div>
              <Link
                href={m.href}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
              >
                {m.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
