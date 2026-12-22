import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

export interface CertificatePdfData {
  publicCode: string;
  learnerName: string;
  scopeTitle: string;
  issuedAt: string;
  scorePercent: number;
  status: "active" | "revoked";
  competencies: { code: string; title: string; nature: string }[];
  verificationUrl: string;
}

/** Normalise les caractères hors WinAnsi (ex. tiret cadratin, œ) pour StandardFonts. */
function toWinAnsiSafe(text: string): string {
  return text
    .replace(/\u2014|\u2013/g, "-")
    .replace(/\u2019|\u2018/g, "'")
    .replace(/\u0153/g, "oe")
    .replace(/\u0152/g, "OE")
    .replace(/\u00a0/g, " ");
}

const NATURE_TEXT: Record<string, string> = {
  knowledge: "Connaissances théoriques",
  simulated_skill: "Compétence simulée",
  field_required: "Pratique terrain requise",
};

export async function generateCertificatePdf(data: CertificatePdfData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  // A4 paysage (841.89 x 595.28 pt)
  const page = doc.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const fontSans = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontSerif = await doc.embedFont(StandardFonts.TimesRoman);

  const slateDark = rgb(0.118, 0.227, 0.373); // #1e3a5f
  const textDark = rgb(0.06, 0.09, 0.16);
  const muted = rgb(0.35, 0.42, 0.51);
  const borderCol = rgb(0.82, 0.86, 0.9);
  const dangerCol = rgb(0.72, 0.11, 0.11);

  // Cadre double sobre et académique
  page.drawRectangle({
    x: 28,
    y: 28,
    width: width - 56,
    height: height - 56,
    borderColor: slateDark,
    borderWidth: 2,
  });
  page.drawRectangle({
    x: 36,
    y: 36,
    width: width - 72,
    height: height - 72,
    borderColor: borderCol,
    borderWidth: 1,
  });

  // Bandeau supérieur
  page.drawRectangle({
    x: 36,
    y: height - 118,
    width: width - 72,
    height: 82,
    color: slateDark,
  });

  page.drawText("QHSSE MASTERY ACADEMY", {
    x: 60,
    y: height - 72,
    size: 20,
    font: fontBold,
    color: rgb(1, 1, 1),
  });

  page.drawText(toWinAnsiSafe("De l'apprentissage à l'expertise professionnelle"), {
    x: 60,
    y: height - 94,
    size: 11,
    font: fontSerif,
    color: rgb(0.86, 0.91, 0.96),
  });

  page.drawText("CERTIFICAT INTERNE DE RÉUSSITE", {
    x: width - 295,
    y: height - 80,
    size: 12,
    font: fontBold,
    color: rgb(0.95, 0.97, 1),
  });

  if (data.status === "revoked") {
    page.drawText("CERTIFICAT RÉVOQUÉ", {
      x: 60,
      y: height - 152,
      size: 20,
      font: fontBold,
      color: dangerCol,
    });
  }

  // Corps principal
  let y = data.status === "revoked" ? height - 185 : height - 165;

  page.drawText(toWinAnsiSafe("Atteste que"), {
    x: 60,
    y,
    size: 12,
    font: fontSans,
    color: muted,
  });

  y -= 34;
  page.drawText(toWinAnsiSafe(data.learnerName), {
    x: 60,
    y,
    size: 26,
    font: fontBold,
    color: textDark,
  });

  y -= 28;
  page.drawText(
    toWinAnsiSafe("a satisfait aux exigences internes d'évaluation pour le parcours suivant :"),
    {
      x: 60,
      y,
      size: 12,
      font: fontSans,
      color: muted,
    },
  );

  y -= 30;
  page.drawText(toWinAnsiSafe(data.scopeTitle), {
    x: 60,
    y,
    size: 17,
    font: fontBold,
    color: slateDark,
  });

  y -= 24;
  const formattedDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(
    new Date(data.issuedAt),
  );
  page.drawText(
    toWinAnsiSafe(`Délivré le ${formattedDate}  |  Score vérifié côté serveur : ${data.scorePercent} %`),
    {
      x: 60,
      y,
      size: 11,
      font: fontSans,
      color: textDark,
    },
  );

  // Compétences évaluées
  y -= 34;
  page.drawText(toWinAnsiSafe("Compétences évaluées sur la plateforme :"), {
    x: 60,
    y,
    size: 11,
    font: fontBold,
    color: textDark,
  });

  y -= 18;
  for (const comp of data.competencies.slice(0, 4)) {
    const line = `- [${comp.code}] ${comp.title} (${NATURE_TEXT[comp.nature] ?? comp.nature})`;
    page.drawText(toWinAnsiSafe(line.slice(0, 95)), {
      x: 68,
      y,
      size: 10,
      font: fontSans,
      color: muted,
    });
    y -= 16;
  }

  // QR Code (PNG embarqué via data URL)
  const qrDataUrl = await QRCode.toDataURL(data.verificationUrl, {
    type: "image/png",
    width: 180,
    margin: 1,
    errorCorrectionLevel: "M",
  });
  const qrImage = await doc.embedPng(qrDataUrl);
  page.drawImage(qrImage, {
    x: width - 175,
    y: 125,
    width: 110,
    height: 110,
  });

  page.drawText("Vérification en ligne", {
    x: width - 175,
    y: 112,
    size: 9,
    font: fontBold,
    color: slateDark,
  });

  // Pied de page : identifiant + mention légale explicite
  page.drawLine({
    start: { x: 60, y: 98 },
    end: { x: width - 60, y: 98 },
    thickness: 0.75,
    color: borderCol,
  });

  page.drawText(toWinAnsiSafe(`Identifiant unique : ${data.publicCode}`), {
    x: 60,
    y: 80,
    size: 9.5,
    font: fontBold,
    color: textDark,
  });

  page.drawText(toWinAnsiSafe(`Adresse de vérification : ${data.verificationUrl}`), {
    x: 60,
    y: 66,
    size: 8.5,
    font: fontSans,
    color: muted,
  });

  page.drawText(
    toWinAnsiSafe(
      "MENTION OBLIGATOIRE : Certificat interne de réussite délivré par QHSSE Mastery Academy. Ne constitue ni un diplôme universitaire, ni une équivalence ECTS, ni une qualification NEBOSH, IOSH ou ISO.",
    ),
    {
      x: 60,
      y: 48,
      size: 7.5,
      font: fontSans,
      color: muted,
    },
  );

  return doc.save();
}
