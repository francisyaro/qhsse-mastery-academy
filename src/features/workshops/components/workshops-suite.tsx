"use client";

import * as React from "react";
import { saveWorkshopAction } from "@/features/workshops/actions";
import {
  computeAmdecIpr,
  computeExposureIndex,
  computeRiskCriticality,
  computeSafetyRates,
} from "@/features/workshops/calculators";
import type { ActionResult } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Alert, Badge, Card, Input, Label, Select } from "@/components/ui/primitives";

const initialState: ActionResult = {};

type TabKey = "risk_matrix" | "cause_tree" | "inspection_report" | "qhsse_dashboard" | "internal_audit";

const TABS: { key: TabKey; label: string }[] = [
  { key: "risk_matrix", label: "Matrice de risques" },
  { key: "cause_tree", label: "Arbre des causes" },
  { key: "inspection_report", label: "Inspection & Plan d'action" },
  { key: "qhsse_dashboard", label: "Indicateurs TF/TG, VLEP & AMDEC" },
  { key: "internal_audit", label: "Audit interne & Non-conformité" },
];

export function WorkshopsSuite() {
  const [tab, setTab] = React.useState<TabKey>("risk_matrix");
  const [state, action, pending] = React.useActionState(saveWorkshopAction, initialState);

  // 1. Matrice de risques
  const [rmTitle, setRmTitle] = React.useState("Évaluation — Atelier maintenance mécanique");
  const [hazard, setHazard] = React.useState("Énergie hydraulique résiduelle sur presse");
  const [pInit, setPInit] = React.useState(3);
  const [gInit, setGInit] = React.useState(4);
  const [measure, setMeasure] = React.useState("Consignation LOTO + purge + calage mécanique");
  const [pRes, setPRes] = React.useState(1);
  const initCrit = computeRiskCriticality(pInit, gInit);
  const resCrit = computeRiskCriticality(pRes, gInit);

  // 2. Arbre des causes
  const [ctTitle, setCtTitle] = React.useState("Arbre des causes — Chute de plain-pied entrepôt");
  const [ultimateFact, setUltimateFact] = React.useState("Fracture du poignet droit du magasinier");
  const [antecedents, setAntecedents] = React.useState(
    "Flaque d'huile hydraulique dans l'allée B\nJoint du chariot n°2 fuyard depuis 3 jours\nAbsence de bac de rétention mobile",
  );
  const [barriers, setBarriers] = React.useState(
    "Maintenance préventive hebdomadaire des chariots\nKit absorbant et procédure d'immobilisation immédiate",
  );

  // 3. Inspection & plan d'action
  const [insTitle, setInsTitle] = React.useState("Rapport d'inspection mensuelle — Zone soudage");
  const [finding, setFinding] = React.useState(
    "Câbles d'alimentation au sol sans passe-câble et extincteur n°4 obstrué par deux palettes.",
  );
  const [owner, setOwner] = React.useState("Chef d'atelier maintenance");
  const [deadline, setDeadline] = React.useState("2027-01-15");

  // 4. Indicateurs TF/TG, VLEP, AMDEC
  const [atCount, setAtCount] = React.useState(6);
  const [lostDays, setLostDays] = React.useState(216);
  const [workedHours, setWorkedHours] = React.useState(360000);
  const [concA, setConcA] = React.useState(40);
  const [vlepA, setVlepA] = React.useState(100);
  const [concB, setConcB] = React.useState(140);
  const [vlepB, setVlepB] = React.useState(200);
  const [amG, setAmG] = React.useState(8);
  const [amO, setAmO] = React.useState(3);
  const [amD, setAmD] = React.useState(5);
  const rates = computeSafetyRates(atCount, lostDays, workedHours);
  const vlepRes = computeExposureIndex([
    { concentration: concA, vlep: vlepA },
    { concentration: concB, vlep: vlepB },
  ]);
  const ipr = computeAmdecIpr(amG, amO, amD);

  // 5. Audit interne & NC
  const [auditTitle, setAuditTitle] = React.useState("Audit interne ISO 45001 — Clause 8.1");
  const [auditClause, setAuditClause] = React.useState("Clause 8.1.4 — Sous-traitants / Coactivité");
  const [auditEvidence, setAuditEvidence] = React.useState(
    "3 entreprises extérieures présentes en atelier le 18/12 sans plan de prévention signé.",
  );
  const [auditSeverity, setAuditSeverity] = React.useState("NC majeure");

  const currentPayload = React.useMemo(() => {
    switch (tab) {
      case "risk_matrix":
        return {
          title: rmTitle,
          payload: { hazard, pInit, gInit, measure, pRes },
          summary: { initialScore: initCrit.score, residualScore: resCrit.score },
        };
      case "cause_tree":
        return {
          title: ctTitle,
          payload: { ultimateFact, antecedents: antecedents.split("\n"), barriers: barriers.split("\n") },
          summary: { factsCount: antecedents.split("\n").filter(Boolean).length },
        };
      case "inspection_report":
        return {
          title: insTitle,
          payload: { finding, owner, deadline },
          summary: { owner, deadline },
        };
      case "qhsse_dashboard":
        return {
          title: "Tableau de bord QHSSE & calculs techniques",
          payload: { atCount, lostDays, workedHours, concA, vlepA, concB, vlepB, amG, amO, amD },
          summary: { tf: rates.tf, tg: rates.tg, vlepIndex: vlepRes.totalIndex, ipr },
        };
      case "internal_audit":
        return {
          title: auditTitle,
          payload: { auditClause, auditEvidence, auditSeverity },
          summary: { severity: auditSeverity },
        };
    }
  }, [
    tab,
    rmTitle,
    hazard,
    pInit,
    gInit,
    measure,
    pRes,
    initCrit.score,
    resCrit.score,
    ctTitle,
    ultimateFact,
    antecedents,
    barriers,
    insTitle,
    finding,
    owner,
    deadline,
    atCount,
    lostDays,
    workedHours,
    concA,
    vlepA,
    concB,
    vlepB,
    amG,
    amO,
    amD,
    rates.tf,
    rates.tg,
    vlepRes.totalIndex,
    ipr,
    auditTitle,
    auditClause,
    auditEvidence,
    auditSeverity,
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.key
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface text-muted-foreground hover:bg-surface-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="space-y-5">
        {tab === "risk_matrix" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Atelier 1 — Matrice de risques (initiale &amp; résiduelle)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Titre de l&apos;analyse</Label>
                <Input value={rmTitle} onChange={(e) => setRmTitle(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Danger identifié</Label>
                <Input value={hazard} onChange={(e) => setHazard(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Probabilité initiale (1–4)</Label>
                <Input type="number" min={1} max={4} value={pInit} onChange={(e) => setPInit(Number(e.target.value) || 1)} className="mt-1" />
              </div>
              <div>
                <Label>Gravité (1–4)</Label>
                <Input type="number" min={1} max={4} value={gInit} onChange={(e) => setGInit(Number(e.target.value) || 1)} className="mt-1" />
              </div>
              <div>
                <Label>Mesure de maîtrise (hiérarchie NIOSH)</Label>
                <Input value={measure} onChange={(e) => setMeasure(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Probabilité résiduelle (1–4)</Label>
                <Input type="number" min={1} max={4} value={pRes} onChange={(e) => setPRes(Number(e.target.value) || 1)} className="mt-1" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 rounded-md bg-surface-muted/60 p-3 text-xs">
              <Badge tone={initCrit.score >= 12 ? "danger" : "warning"}>
                Criticité initiale : {initCrit.score} ({initCrit.level})
              </Badge>
              <Badge tone={resCrit.score >= 12 ? "danger" : "success"}>
                Criticité résiduelle : {resCrit.score} ({resCrit.level})
              </Badge>
            </div>
          </div>
        )}

        {tab === "cause_tree" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Atelier 2 — Arbre des causes (faits objectifs)</h2>
            <div>
              <Label>Titre de l&apos;enquête</Label>
              <Input value={ctTitle} onChange={(e) => setCtTitle(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Fait ultime (dommage ou incident)</Label>
              <Input value={ultimateFact} onChange={(e) => setUltimateFact(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Faits antécédents vérifiés (un par ligne — aucun jugement)</Label>
              <textarea
                rows={4}
                value={antecedents}
                onChange={(e) => setAntecedents(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-sm"
              />
            </div>
            <div>
              <Label>Barrières de prévention déduites</Label>
              <textarea
                rows={3}
                value={barriers}
                onChange={(e) => setBarriers(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {tab === "inspection_report" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Atelier 3 — Rapport d&apos;inspection &amp; Plan d&apos;action</h2>
            <div>
              <Label>Titre du rapport</Label>
              <Input value={insTitle} onChange={(e) => setInsTitle(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Constat factuel localisé</Label>
              <textarea
                rows={3}
                value={finding}
                onChange={(e) => setFinding(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-sm"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Responsable de l&apos;action</Label>
                <Input value={owner} onChange={(e) => setOwner(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Échéance</Label>
                <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="mt-1" />
              </div>
            </div>
          </div>
        )}

        {tab === "qhsse_dashboard" && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold">Atelier 4 — Calculateurs TF/TG, Indice VLEP &amp; AMDEC</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>AT avec arrêt</Label>
                <Input type="number" value={atCount} onChange={(e) => setAtCount(Number(e.target.value) || 0)} className="mt-1" />
              </div>
              <div>
                <Label>Jours perdus</Label>
                <Input type="number" value={lostDays} onChange={(e) => setLostDays(Number(e.target.value) || 0)} className="mt-1" />
              </div>
              <div>
                <Label>Heures travaillées</Label>
                <Input type="number" value={workedHours} onChange={(e) => setWorkedHours(Number(e.target.value) || 1)} className="mt-1" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="primary">TF = {rates.tf} AT / M h</Badge>
              <Badge tone="primary">TG = {rates.tg} j / 1 000 h</Badge>
            </div>

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-4">
              <div>
                <Label>Conc. A (mg/m³)</Label>
                <Input type="number" value={concA} onChange={(e) => setConcA(Number(e.target.value) || 0)} className="mt-1" />
              </div>
              <div>
                <Label>VLEP A</Label>
                <Input type="number" value={vlepA} onChange={(e) => setVlepA(Number(e.target.value) || 1)} className="mt-1" />
              </div>
              <div>
                <Label>Conc. B (mg/m³)</Label>
                <Input type="number" value={concB} onChange={(e) => setConcB(Number(e.target.value) || 0)} className="mt-1" />
              </div>
              <div>
                <Label>VLEP B</Label>
                <Input type="number" value={vlepB} onChange={(e) => setVlepB(Number(e.target.value) || 1)} className="mt-1" />
              </div>
            </div>
            <Badge tone={vlepRes.exceedsLimit ? "danger" : "success"}>
              Indice d&apos;exposition cumulé I = {vlepRes.totalIndex}{" "}
              {vlepRes.exceedsLimit ? "(DÉPASSEMENT > 1)" : "(Conforme ≤ 1)"}
            </Badge>

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
              <div>
                <Label>AMDEC Gravité (1–10)</Label>
                <Input type="number" min={1} max={10} value={amG} onChange={(e) => setAmG(Number(e.target.value) || 1)} className="mt-1" />
              </div>
              <div>
                <Label>AMDEC Occurrence (1–10)</Label>
                <Input type="number" min={1} max={10} value={amO} onChange={(e) => setAmO(Number(e.target.value) || 1)} className="mt-1" />
              </div>
              <div>
                <Label>AMDEC Non-Détectabilité (1–10)</Label>
                <Input type="number" min={1} max={10} value={amD} onChange={(e) => setAmD(Number(e.target.value) || 1)} className="mt-1" />
              </div>
            </div>
            <Badge tone={ipr >= 100 ? "danger" : "primary"}>IPR AMDEC = {ipr}</Badge>
          </div>
        )}

        {tab === "internal_audit" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Atelier 5 — Préparation d&apos;audit interne &amp; Non-conformité</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Intitulé de l&apos;audit</Label>
                <Input value={auditTitle} onChange={(e) => setAuditTitle(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>Qualification de l&apos;écart</Label>
                <Select value={auditSeverity} onChange={(e) => setAuditSeverity(e.target.value)} className="mt-1">
                  <option value="NC majeure">Non-conformité majeure</option>
                  <option value="NC mineure">Non-conformité mineure</option>
                  <option value="Point sensible">Point sensible / Piste d&apos;amélioration</option>
                </Select>
              </div>
            </div>
            <div>
              <Label>Critère / Clause ISO ou réglementaire</Label>
              <Input value={auditClause} onChange={(e) => setAuditClause(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label>Preuve objective constatée</Label>
              <textarea
                rows={3}
                value={auditEvidence}
                onChange={(e) => setAuditEvidence(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background p-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {state.error && <Alert tone="danger">{state.error}</Alert>}
        {state.success && <Alert tone="success">{state.success}</Alert>}

        <form action={action} className="border-t border-border pt-4">
          <input type="hidden" name="workshopType" value={tab} />
          <input type="hidden" name="title" value={currentPayload.title} />
          <input type="hidden" name="payloadJson" value={JSON.stringify(currentPayload.payload)} />
          <input type="hidden" name="summaryJson" value={JSON.stringify(currentPayload.summary)} />
          <Button type="submit" disabled={pending}>
            {pending ? "Enregistrement..." : "Enregistrer cet atelier dans mon espace"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
