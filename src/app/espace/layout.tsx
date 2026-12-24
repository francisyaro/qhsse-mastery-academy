import Link from "next/link";
import {
  Award,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Building2,
  Calendar,
  FilePenLine,
  FlaskConical,
  Layers,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { isAdminRole, requireAuthenticatedUser } from "@/lib/auth/session";
import { signOutAction } from "@/features/auth/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const LEARNER_NAV = [
  { href: "/espace", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/espace/formations", label: "Mes formations", icon: BookOpen },
  { href: "/espace/ateliers", label: "Ateliers pro", icon: Wrench },
  { href: "/espace/laboratoire", label: "Laboratoire virtuel", icon: FlaskConical },
  { href: "/espace/entreprise-virtuelle", label: "Entreprise FTIE", icon: Building2 },
  { href: "/espace/recherche", label: "Recherche appliquée", icon: BookOpenCheck },
  { href: "/espace/planificateur", label: "Planificateur", icon: Calendar },
  { href: "/espace/revisions", label: "Révisions SM-2", icon: Layers },
  { href: "/espace/tuteur", label: "Tuteur IA", icon: Sparkles },
  { href: "/espace/exercices-ouverts", label: "Exercices ouverts", icon: FilePenLine },
  { href: "/espace/glossaire", label: "Glossaire", icon: BookOpen },
  { href: "/espace/resultats", label: "Mes résultats", icon: BarChart3 },
  { href: "/espace/passeport", label: "Passeport compétences", icon: ShieldCheck },
  { href: "/espace/certificats", label: "Mes certificats", icon: Award },
  { href: "/espace/profil", label: "Profil", icon: User },
  { href: "/espace/parametres", label: "Paramètres", icon: Settings },
];

export default async function LearnerLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireAuthenticatedUser({ allowUnboarded: true });
  const admin = isAdminRole(ctx.roles);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/espace" className="flex items-center gap-2 font-semibold text-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            <span>QHSSE Mastery Academy</span>
          </Link>
          <div className="flex items-center gap-3">
            {admin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted"
              >
                <Shield className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                Administration
              </Link>
            )}
            <ThemeToggle />
            <form action={signOutAction}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Déconnexion</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <aside className="w-full shrink-0 md:w-56">
          <nav aria-label="Espace apprenant" className="flex flex-wrap gap-1 md:flex-col">
            {LEARNER_NAV.map((item) => (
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
