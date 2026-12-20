import { getSessionContext } from "@/lib/auth/session";
import { SiteFooter, SiteHeader } from "@/components/layout/site-chrome";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const ctx = await getSessionContext();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader isAuthenticated={Boolean(ctx)} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
