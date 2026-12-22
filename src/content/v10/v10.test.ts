import { describe, expect, it } from "vitest";
import { contentBlocksSchema } from "@/features/reader/content-schema";
import { questionSeedSchema } from "@/features/assessment/schemas";
import { V02_MODULES, V02_REFERENCES } from "@/content/v02";
import { V10_REFERENCES } from "./references";
import { SEMESTER1_NEW_MODULES } from "./semester1-modules";
import { SEMESTER2_NEW_MODULES } from "./semester2-modules";
import { V10_QUESTIONS } from "./questions";

describe("V1.0 complete Level 1 curriculum integrity", () => {
  it("covers all 15 Level 1 modules across 2 semesters and 6 teaching units", () => {
    const newMods = [...SEMESTER1_NEW_MODULES, ...SEMESTER2_NEW_MODULES];
    expect(V02_MODULES.length + newMods.length).toBe(15);

    const refCodes = new Set([...V02_REFERENCES, ...V10_REFERENCES].map((r) => r.code));
    const seenModCodes = new Set<string>(V02_MODULES.map((m) => m.code));

    for (const mod of newMods) {
      expect(seenModCodes.has(mod.code)).toBe(false);
      seenModCodes.add(mod.code);
      expect(mod.referenceCodes.length).toBeGreaterThanOrEqual(1);
      for (const rc of mod.referenceCodes) expect(refCodes.has(rc)).toBe(true);
      for (const chap of mod.chapters) {
        for (const seg of chap.segments) {
          expect(contentBlocksSchema.safeParse(seg.contentBlocks).success).toBe(true);
        }
      }
    }

    expect(seenModCodes.size).toBe(15);
  });

  it("validates all 15 new V1.0 questions against Zod schema", () => {
    expect(V10_QUESTIONS).toHaveLength(15);
    for (const q of V10_QUESTIONS) {
      expect(questionSeedSchema.safeParse(q).success).toBe(true);
    }
  });
});
