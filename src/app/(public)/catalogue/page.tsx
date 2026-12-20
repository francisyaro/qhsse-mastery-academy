import type { Metadata } from "next";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Catalogue des parcours",
};

const LEVELS = [
  {
    code: "N1",
    title: "Niveau 1 — Fondamentaux QHSSE",
    note: "Niveau interne inspiré L1 · Volume indicatif : 400 h",
    status: "3 modules exemplaires prévus en V0.2",
    topics:
      "Introduction au QHSSE, dangers/risques/prévention, fondamentaux SST, chimie, physique, biologie humaine, maths/statistiques, qualité, environnement, droit du travail.",
  },
  {
    code: "N2",
    title: "Niveau 2 — Technicien QHSSE",
    note: "Niveau interne inspiré L2 · Volume indicatif : 400 h",
    status: "Prévu en V2.1",
    topics:
      "Évaluation des risques, hygiène industrielle, toxicologie, métrologie, ergonomie, risques chimiques/biologiques/électriques/mécaniques, incendie, déchets.",
  },
  {
    code: "N3",
    title: "Niveau 3 — Chargé QHSSE",
    note: "Niveau interne inspiré L3 · Volume indicatif : 400 h",
    status: "Prévu en V2.2",
    topics:
      "ISO 9001, ISO 14001, ISO 45001, systèmes intégrés, arbre des causes, HIRA, JSA, AMDEC, audit interne, veille réglementaire, indicateurs.",
  },
  {
    code: "N4",
    title: "Niveau 4 — Manager QHSSE",
    note: "Niveau interne inspiré M1 · Volume indicatif : 350 h",
    status: "Prévu en V3.1",
    topics:
      "Management stratégique, leadership, culture de sécurité, ISO 31000, ISO 19011, sous-traitants, RPS, gestion de crise, RSE.",
  },
  {
    code: "N5",
    title: "Niveau 5 — Expertise QHSSE avancée",
    note: "Niveau interne inspiré M2 · Volume indicatif : 350 h",
    status: "Prévu en V3.2",
    topics:
      "Sécurité des procédés, HAZOP, HAZID, Bow-Tie, LOPA, ATEX, risques industriels majeurs, modélisation, méthodologie de recherche.",
  },
  {
    code: "N6",
    title: "Niveau 6 — Préparation aux qualifications internationales",
    note: "Préparation indépendante (non agréée) · Volume indicatif : 300 h",
    status: "Prévu en V4.x",
    topics: "Préparation NEBOSH IGC, NEBOSH Level 6 International Diploma, IOSH Managing Safely, audit ISO.",
  },
  {
    code: "N7",
    title: "Niveau 7 — Expertise professionnelle et conseil",
    note: "Ne se substitue pas à l'expérience terrain · Volume indicatif : 200 h",
    status: "Prévu en V5.1",
    topics: "Conseil QHSSE, diagnostic organisationnel, audit complexe, management multisite, gestion de crise.",
  },
];

export default function CataloguePage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <Badge tone="warning">Catalogue dynamique prévu en V0.2</Badge>
        <h1 className="text-3xl font-bold tracking-tight">Catalogue des parcours</h1>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Aperçu de l&apos;architecture académique interne (volume indicatif total configurable : 2 400 h).
          Aucun module n&apos;est encore ouvert à l&apos;inscription en V0.1 : les trois premiers modules
          exemplaires du Niveau 1 seront livrés en V0.2.
        </p>
      </div>

      <div className="grid gap-4">
        {LEVELS.map((lvl) => (
          <Card key={lvl.code} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{lvl.title}</h2>
              <Badge tone="neutral">{lvl.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{lvl.note}</p>
            <p className="text-sm text-muted-foreground">{lvl.topics}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
