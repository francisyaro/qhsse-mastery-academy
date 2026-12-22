import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSessionContext, isAdminRole } from "@/lib/auth/session";
import { generateCertificatePdf } from "@/features/certificates/pdf";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ publicCode: string }> },
) {
  const ctx = await getSessionContext();
  if (!ctx) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  const { publicCode } = await context.params;
  const supabase = await createClient();

  const { data: cert } = await supabase
    .from("certificates")
    .select(
      "id, user_id, scope_title, learner_name, public_code, competencies_snapshot, score_ratio, status, issued_at",
    )
    .eq("public_code", publicCode.toUpperCase())
    .maybeSingle();

  if (!cert || (cert.user_id !== ctx.userId && !isAdminRole(ctx.roles))) {
    return NextResponse.json({ error: "Certificat introuvable." }, { status: 404 });
  }

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || new URL(request.url).origin;

  const pdfBytes = await generateCertificatePdf({
    publicCode: cert.public_code,
    learnerName: cert.learner_name,
    scopeTitle: cert.scope_title,
    issuedAt: cert.issued_at,
    scorePercent: Math.round(Number(cert.score_ratio) * 100),
    status: cert.status,
    competencies: (cert.competencies_snapshot ?? []) as {
      code: string;
      title: string;
      nature: string;
    }[],
    verificationUrl: `${origin}/verifier/${cert.public_code}`,
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${cert.public_code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
