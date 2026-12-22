import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminUser } from "@/lib/auth/session";
import { listAllCertificatesAdmin } from "@/features/certificates/queries";
import { RevokeCertificateForm } from "@/features/certificates/components/revoke-certificate-form";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Gestion des certificats" };

export default async function AdminCertificatsPage() {
  await requireAdminUser();
  const certs = await listAllCertificatesAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Certificats internes délivrés</h1>
        <p className="text-sm text-muted-foreground">
          Suivi des émissions et révocation traçable (enregistrée dans{" "}
          <code>certificate_revocations</code> et le journal d&apos;audit).
        </p>
      </div>

      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Titulaire &amp; Formation</th>
              <th className="px-4 py-3">Émission</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Révocation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {certs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  Aucun certificat émis pour l&apos;instant.
                </td>
              </tr>
            ) : (
              certs.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link href={`/verifier/${c.public_code}`} className="text-primary hover:underline">
                      {c.public_code}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{c.learner_name}</p>
                    <p className="text-xs text-muted-foreground">{c.scope_title}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(c.issued_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={c.status === "active" ? "success" : "danger"}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {c.status === "active" ? (
                      <RevokeCertificateForm certificateId={c.id} />
                    ) : (
                      <span className="text-xs text-muted-foreground">Déjà révoqué</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
