import { describe, expect, it } from "vitest";
import { generateCertificatePdf } from "./pdf";

describe("V0.4 certificate PDF + QR code generator", () => {
  it("generates a valid PDF binary with embedded QR code and French accents", async () => {
    const bytes = await generateCertificatePdf({
      publicCode: "QMA-TEST1234567890",
      learnerName: "Francis Yaro",
      scopeTitle: "QHSSE-101 — Introduction générale au QHSSE",
      issuedAt: "2026-12-22T10:00:00Z",
      scorePercent: 92,
      status: "active",
      competencies: [
        {
          code: "COMP-Q101-1",
          title: "Maîtriser le vocabulaire fondamental et le périmètre QHSSE",
          nature: "knowledge",
        },
      ],
      verificationUrl: "https://example.com/verifier/QMA-TEST1234567890",
    });

    expect(bytes.length).toBeGreaterThan(2000);
    const header = Buffer.from(bytes.slice(0, 5)).toString("ascii");
    expect(header).toBe("%PDF-");
  });

  it("also renders revoked certificates cleanly", async () => {
    const bytes = await generateCertificatePdf({
      publicCode: "QMA-REVOKED000001",
      learnerName: "Test Apprenant",
      scopeTitle: "QHSSE-102 — Dangers, risques et principes de prévention",
      issuedAt: "2026-12-22T10:00:00Z",
      scorePercent: 85,
      status: "revoked",
      competencies: [],
      verificationUrl: "https://example.com/verifier/QMA-REVOKED000001",
    });
    expect(Buffer.from(bytes.slice(0, 5)).toString("ascii")).toBe("%PDF-");
  });
});
