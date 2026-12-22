import { describe, expect, it } from "vitest";
import { gradeDeterministically, questionSeedSchema } from "./schemas";
import { V03_ASSESSMENTS, V03_QUESTIONS } from "@/content/v03/questions";

describe("V0.3 assessment grading and question bank integrity", () => {
  it("grades all objective question types accurately", () => {
    expect(gradeDeterministically("single_choice", "a", "a")).toBe(true);
    expect(gradeDeterministically("single_choice", "b", "a")).toBe(false);
    expect(gradeDeterministically("true_false", "TRUE", "true")).toBe(true);

    expect(gradeDeterministically("multiple_choice", ["c", "a"], ["a", "c"])).toBe(true);
    expect(gradeDeterministically("multiple_choice", ["a"], ["a", "c"])).toBe(false);

    expect(gradeDeterministically("ordering", ["1", "2", "3"], ["1", "2", "3"])).toBe(true);
    expect(gradeDeterministically("ordering", ["2", "1", "3"], ["1", "2", "3"])).toBe(false);

    expect(
      gradeDeterministically("matching", { a: "1", b: "2" }, { a: "1", b: "2" }),
    ).toBe(true);
    expect(
      gradeDeterministically("matching", { a: "2", b: "1" }, { a: "1", b: "2" }),
    ).toBe(false);

    expect(gradeDeterministically("fill_blank", " Réel ", ["réel", "reel"])).toBe(true);
    expect(gradeDeterministically("numeric", "20,05", 20, 0.1)).toBe(true);
    expect(gradeDeterministically("numeric", "25", 20, 0.1)).toBe(false);

    expect(
      gradeDeterministically(
        "risk_matrix",
        { probability: 3, severity: 4, level: "critique" },
        { probability: 3, severity: 4, level: "critique" },
      ),
    ).toBe(true);
  });

  it("validates all 26 V0.3 questions and 6 operational assessments", () => {
    const qCodes = new Set<string>();
    for (const q of V03_QUESTIONS) {
      const parsed = questionSeedSchema.safeParse(q);
      expect(parsed.success).toBe(true);
      expect(qCodes.has(q.code)).toBe(false);
      qCodes.add(q.code);
    }

    expect(V03_ASSESSMENTS).toHaveLength(6);
    for (const a of V03_ASSESSMENTS) {
      expect(a.questionCodes.length).toBeGreaterThanOrEqual(a.questionCount);
      for (const qc of a.questionCodes) {
        expect(qCodes.has(qc)).toBe(true);
      }
    }
  });
});
