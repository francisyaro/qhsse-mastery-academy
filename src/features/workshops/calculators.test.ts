import { describe, expect, it } from "vitest";
import {
  computeAmdecIpr,
  computeExposureIndex,
  computeRiskCriticality,
  computeSafetyRates,
} from "./calculators";
import { LEVEL2_MODULES } from "@/content/v20/level2-modules";
import { LEVEL3_MODULES } from "@/content/v20/level3-modules";
import { V20_QUESTIONS } from "@/content/v20/questions";
import { contentBlocksSchema } from "@/features/reader/content-schema";
import { questionSeedSchema } from "@/features/assessment/schemas";

describe("V2.0 professional workshops calculators and N2/N3 curriculum", () => {
  it("computes risk criticality, VLEP additive index, TF/TG and AMDEC IPR accurately", () => {
    expect(computeRiskCriticality(3, 4)).toEqual({ score: 12, level: "critique" });
    expect(computeRiskCriticality(1, 4)).toEqual({ score: 4, level: "vigilance_majeure" });

    const exp = computeExposureIndex([
      { concentration: 40, vlep: 100 },
      { concentration: 140, vlep: 200 },
    ]);
    expect(exp.totalIndex).toBe(1.1);
    expect(exp.exceedsLimit).toBe(true);

    expect(computeSafetyRates(6, 216, 360000)).toEqual({ tf: 16.67, tg: 0.6 });
    expect(computeAmdecIpr(8, 3, 5)).toBe(120);
  });

  it("validates all 12 N2/N3 modules and 12 V2.0 operational questions", () => {
    const mods = [...LEVEL2_MODULES, ...LEVEL3_MODULES];
    expect(mods).toHaveLength(12);
    for (const m of mods) {
      for (const c of m.chapters) {
        for (const s of c.segments) {
          expect(contentBlocksSchema.safeParse(s.contentBlocks).success).toBe(true);
        }
      }
    }
    expect(V20_QUESTIONS).toHaveLength(12);
    for (const q of V20_QUESTIONS) {
      expect(questionSeedSchema.safeParse(q).success).toBe(true);
    }
  });
});
