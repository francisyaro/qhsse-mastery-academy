import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Vérifier un certificat interne" };

async function lookupAction(formData: FormData) {
  "use server";
  const code = String(formData.get("code") ?? "")
    .trim()
    .toUpperCase();
  if (code) redirect(`/verifier/${encodeURIComponent(code)}`);
}

export default function VerifyIndexPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-14 sm:px-6">
      <div className="space-y-2 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
        <h1 className="text-3xl font-bold tracking-tight">Vérifier un certificat interne</h1>
        <p className="text-sm text-muted-foreground">
          Saisissez l&apos;identifiant unique figurant sur le certificat PDF (ex.{" "}
          <code className="font-mono">QMA-...</code>) ou scannez son QR code.
        </p>
      </div>

      <Card>
        <form action={lookupAction} className="space-y-4">
          <div>
            <Label htmlFor="code">Identifiant unique du certificat</Label>
            <Input
              id="code"
              name="code"
              type="text"
              required
              placeholder="QMA-XXXXXXXXXXXXXXXXXXXX"
              className="mt-1 font-mono uppercase"
            />
          </div>
          <Button type="submit" className="w-full">
            Vérifier l&apos;authenticité
          </Button>
        </form>
      </Card>
    </div>
  );
}
