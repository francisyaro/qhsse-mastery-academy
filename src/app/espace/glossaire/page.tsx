import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { listGlossaryTerms } from "@/features/reader/queries";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Glossaire QHSSE" };

export default async function GlossairePage() {
  await requireAuthenticatedUser();
  const terms = await listGlossaryTerms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Glossaire QHSSE (FR / EN)</h1>
        <p className="text-sm text-muted-foreground">
          Définitions de référence alignées sur les sources institutionnelles (OIT, OMS, NIOSH, INRS,
          EU-OSHA, ISO).
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {terms.map((t) => (
          <Card key={t.id} className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-foreground">{t.term}</h2>
              <Badge tone="neutral">{t.domain}</Badge>
            </div>
            {t.english_term && (
              <p className="text-xs italic text-primary">EN : {t.english_term}</p>
            )}
            <p className="text-sm leading-relaxed text-muted-foreground">{t.definition}</p>
            {t.source_code && (
              <p className="font-mono text-[11px] text-muted-foreground">Source : {t.source_code}</p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
