import { describe, expect, it } from "vitest";
import { contentBlocksSchema } from "../../features/reader/content-schema";
import { questionSeedSchema } from "../../features/assessment/schemas";
import { MASTER_MODULES, V30_QUESTIONS } from "./master-modules";
import { V30_SIMULATIONS } from "./simulations";

describe("Contenus V3.0 (Master N4/N5 et Laboratoire Virtuel)", () => {
  it("contient 4 modules Niveau 4 et 4 modules Niveau 5 conformes au schéma Zod", () => {
    const n4 = MASTER_MODULES.filter((m) => m.levelCode === "N4");
    const n5 = MASTER_MODULES.filter((m) => m.levelCode === "N5");
    expect(n4).toHaveLength(4);
    expect(n5).toHaveLength(4);

    for (const mod of MASTER_MODULES) {
      expect(mod.referenceCodes.length).toBeGreaterThan(0);
      for (const chap of mod.chapters) {
        for (const seg of chap.segments) {
          expect(() => contentBlocksSchema.parse(seg.contentBlocks)).not.toThrow();
        }
      }
    }
  });

  it("valide les 8 questions Master V3.0 (dont LOPA numérique et ERC classement)", () => {
    expect(V30_QUESTIONS).toHaveLength(8);
    for (const q of V30_QUESTIONS) {
      expect(() => questionSeedSchema.parse(q)).not.toThrow();
    }
  });

  it("valide les 4 simulations interactives du Laboratoire Virtuel", () => {
    expect(V30_SIMULATIONS).toHaveLength(4);
    for (const sim of V30_SIMULATIONS) {
      expect(sim.scenarios.length).toBeGreaterThanOrEqual(2);
      for (const sc of sim.scenarios) {
        const optionIds = sc.options.map((o) => o.id);
        expect(optionIds).toContain(sc.bestOptionId);
        expect(sc.rationale.length).toBeGreaterThan(20);
      }
    }
  });
});
