import { describe, expect, it } from "vitest";
import { computeCompletionPercent, contentBlocksSchema } from "./content-schema";
import { V02_GLOSSARY, V02_MODULES, V02_REFERENCES } from "@/content/v02";

describe("V0.2 content schema and exemplary modules integrity", () => {
  it("computes completion percentages safely", () => {
    expect(computeCompletionPercent(0, 0)).toBe(0);
    expect(computeCompletionPercent(4, 10)).toBe(40);
    expect(computeCompletionPercent(12, 10)).toBe(100);
  });

  it("validates all 3 modules, 28 chapters and segments against Zod schema", () => {
    expect(V02_MODULES).toHaveLength(3);
    const refCodes = new Set(V02_REFERENCES.map((r) => r.code));
    const seenCodes = new Set<string>();

    let chapterCount = 0;
    for (const mod of V02_MODULES) {
      expect(mod.learningObjectives.length).toBeGreaterThanOrEqual(3);
      expect(mod.referenceCodes.length).toBeGreaterThanOrEqual(3);
      for (const rc of mod.referenceCodes) {
        expect(refCodes.has(rc)).toBe(true);
      }

      for (const chap of mod.chapters) {
        chapterCount++;
        expect(seenCodes.has(chap.code)).toBe(false);
        seenCodes.add(chap.code);

        for (const seg of chap.segments) {
          expect(seenCodes.has(seg.code)).toBe(false);
          seenCodes.add(seg.code);
          const parsed = contentBlocksSchema.safeParse(seg.contentBlocks);
          expect(parsed.success).toBe(true);
          expect(seg.synthesis.length).toBeGreaterThan(20);
        }
      }
    }

    expect(chapterCount).toBe(28);
    expect(V02_GLOSSARY.length).toBeGreaterThanOrEqual(10);
  });
});
