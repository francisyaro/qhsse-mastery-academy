import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/academie", label: "Académie" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/methode", label: "Méthode" },
  { href: "/certificats", label: "Certificats" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>QHSSE Mastery Academy</span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link href="/espace" className={buttonVariants({ size: "sm" })}>
              Mon espace
            </Link>
          ) : (
            <>
              <Link href="/connexion" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Connexion
              </Link>
              <Link href="/inscription" className={buttonVariants({ size: "sm" })}>
                Inscription
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div className="space-y-2">
            <p className="font-semibold text-foreground">QHSSE Mastery Academy</p>
            <p className="text-sm text-muted-foreground">
              De l&apos;apprentissage à l&apos;expertise professionnelle.
            </p>
            <p className="text-xs text-muted-foreground">
              Plateforme d&apos;autoformation indépendante. Les certificats délivrés sont des certificats
              internes de réussite et ne constituent ni un diplôme universitaire ni une qualification
              NEBOSH, IOSH ou ISO.
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Parcours</p>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/academie" className="hover:text-foreground">
                  Présentation de l&apos;académie
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="hover:text-foreground">
                  Catalogue des parcours
                </Link>
              </li>
              <li>
                <Link href="/methode" className="hover:text-foreground">
                  Méthode pédagogique
                </Link>
              </li>
              <li>
                <Link href="/certificats" className="hover:text-foreground">
                  Certificats internes
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Informations légales</p>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/confidentialite" className="hover:text-foreground">
                  Politique de confidentialité
                </Link>
              </li>
              <li>
                <Link href="/conditions-utilisation" className="hover:text-foreground">
                  Conditions d&apos;utilisation
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-border pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} QHSSE Mastery Academy — Version V0.5 (IA socratique, RAG vérifié &amp; apprentissage adaptatif).
        </div>
      </div>
    </footer>
  );
}
