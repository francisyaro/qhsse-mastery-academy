import Link from "next/link";
import { ArrowLeft, Award, BookOpen, Cpu, FileText, LayoutDashboard, Shield, Users } from "lucide-react";
import { requireAdminUser } from "@/lib/auth/session";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

const ADMIN_NAV = [
  { href: "/admin", label: "Vue générale", icon: LayoutDashboard },
  { href: "/admin/contenus", label: "Contenus pédagogiques", icon: BookOpen },
  { href: "/admin/certificats", label: "Certificats internes", icon: Award },
  { href: "/admin/ia", label: "IA & coûts", icon: Cpu },
  { href: "/admin/utilisateurs", label: "Utilisateurs & rôles", icon: Users },
  { href: "/admin/journal", label: "Journal d'audit", icon: FileText },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireAdminUser();
  const isSuper = ctx.roles.includes("super_admin");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="font-semibold">Administration</span>
            <Badge tone={isSuper ? "primary" : "neutral"}>
              {isSuper ? "super_admin" : "admin"}
            </Badge>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/espace"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Espace apprenant
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <nav aria-label="Administration" className="flex flex-wrap gap-1 md:flex-col">
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
