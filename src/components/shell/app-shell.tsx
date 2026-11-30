"use client";

import { LogOut, MoreHorizontal, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useCurrentMember } from "@/lib/data/hooks";
import { getRepository } from "@/lib/data/repository";
import { DATA_BACKEND } from "@/lib/supabase/env";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./command-palette";
import { NAV_ITEMS, isActive } from "./nav";
import { ThemeToggle } from "./theme-toggle";

const MOBILE_TABS = ["/", "/catalogue", "/depenses"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const { member, isLoading } = useCurrentMember();

  // Garde côté client (le proxy fait la même vérification côté serveur)
  useEffect(() => {
    let alive = true;
    void getRepository()
      .currentUserId()
      .then((id) => {
        if (!alive) return;
        if (!id) router.replace(`/connexion?suite=${encodeURIComponent(pathname)}`);
        else setChecked(true);
      });
    return () => {
      alive = false;
    };
  }, [router, pathname]);

  const signOut = async () => {
    await getRepository().signOut();
    router.replace("/connexion");
  };

  if (!checked) return <div className="min-h-dvh bg-bg" aria-busy="true" />;

  if (!isLoading && member === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-center">
        <div className="max-w-sm">
          <p className="font-medium">Ce compte n&apos;a pas accès à ResellOS.</p>
          <p className="mt-1 text-sm text-muted">
            L&apos;espace est limité à deux associés actifs. Demandez à l&apos;administrateur d&apos;activer votre compte.
          </p>
          <button className="mt-4 text-sm text-accent underline" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh">
      {/* Navigation latérale (ordinateur) */}
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-border bg-bg-subtle md:flex">
        <div className="flex h-14 items-center gap-2 px-4">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">ResellOS</span>
        </div>
        <button
          onClick={() => setPaletteOpen(true)}
          className="mx-3 mb-3 flex h-8 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 text-[13px] text-faint shadow-sm hover:border-border-strong"
        >
          <Search className="size-3.5" />
          <span className="flex-1 text-left">Rechercher</span>
          <kbd className="rounded border border-border px-1 font-mono text-[10px]">⌘K</kbd>
        </button>
        <nav className="flex flex-1 flex-col gap-0.5 px-2" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors duration-100",
                  active ? "bg-surface text-text shadow-sm ring-1 ring-border" : "text-muted hover:bg-surface-hover hover:text-text",
                )}
              >
                <item.icon className={cn("size-4", active ? "text-accent" : "text-faint")} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 border-t border-border p-3">
          <div className="flex size-7 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
            {member?.display_name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{member?.display_name}</p>
            <p className="text-[11px] text-faint">{member?.role === "admin" ? "Administrateur" : "Associé"}</p>
          </div>
          <ThemeToggle />
          <button onClick={signOut} className="rounded-md p-1.5 text-faint hover:bg-surface-hover hover:text-text" aria-label="Se déconnecter">
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {DATA_BACKEND === "memoire" ? (
          <div className="bg-warning-soft px-4 py-1.5 text-center text-xs font-medium text-warning">
            Mode test : données locales fictives, rien n&apos;est enregistré sur le serveur.
          </div>
        ) : null}

        {/* En-tête (téléphone) */}
        <header className="pt-safe sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md md:hidden">
          <div className="flex h-12 items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2">
              <Logo />
              <span className="font-semibold tracking-tight">ResellOS</span>
            </Link>
            <button
              onClick={() => setPaletteOpen(true)}
              className="-mr-2 rounded-lg p-2 text-muted active:bg-surface-hover"
              aria-label="Rechercher"
            >
              <Search className="size-5" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-12">{children}</main>

        {/* Barre d'onglets (téléphone) */}
        <nav
          className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-bg/90 backdrop-blur-md md:hidden"
          aria-label="Navigation mobile"
        >
          <div className="grid h-14 grid-cols-5">
            {MOBILE_TABS.slice(0, 2).map((href) => (
              <TabLink key={href} href={href} pathname={pathname} />
            ))}
            <button
              onClick={() => setAddOpen(true)}
              className="flex items-center justify-center"
              aria-label="Ajouter"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-text shadow-sm transition-transform duration-150 ease-out active:scale-[0.94]">
                <Plus className="size-5" />
              </span>
            </button>
            <TabLink href="/depenses" pathname={pathname} />
            <button
              onClick={() => setMoreOpen(true)}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium",
                ["/fournisseurs", "/rentabilite", "/journal", "/parametres"].some((h) => isActive(pathname, h))
                  ? "text-accent"
                  : "text-faint",
              )}
            >
              <MoreHorizontal className="size-5" />
              Plus
            </button>
          </div>
        </nav>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <Dialog open={addOpen} onOpenChange={setAddOpen} title="Ajouter">
        <div className="flex flex-col gap-1 pb-2">
          <SheetLink href="/catalogue/nouveau" onNavigate={() => setAddOpen(false)}>Un produit</SheetLink>
          <SheetLink href="/depenses?nouvelle=1" onNavigate={() => setAddOpen(false)}>Une dépense</SheetLink>
          <SheetLink href="/fournisseurs?nouveau=1" onNavigate={() => setAddOpen(false)}>Un fournisseur</SheetLink>
        </div>
      </Dialog>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen} title="Menu">
        <div className="flex flex-col gap-1 pb-2">
          {NAV_ITEMS.filter((n) => !MOBILE_TABS.includes(n.href)).map((n) => (
            <SheetLink key={n.href} href={n.href} icon={<n.icon className="size-5 text-faint" />} onNavigate={() => setMoreOpen(false)}>
              {n.label}
            </SheetLink>
          ))}
          <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm text-muted">{member?.display_name}</span>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button onClick={signOut} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted">
                <LogOut className="size-4" /> Déconnexion
              </button>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function TabLink({ href, pathname }: { href: string; pathname: string }) {
  const item = NAV_ITEMS.find((n) => n.href === href)!;
  const active = isActive(pathname, href);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn("flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium", active ? "text-accent" : "text-faint")}
    >
      <item.icon className="size-5" />
      {href === "/" ? "Accueil" : item.label}
    </Link>
  );
}

function SheetLink({ href, children, icon, onNavigate }: { href: string; children: ReactNode; icon?: ReactNode; onNavigate: () => void }) {
  return (
    <Link href={href} onClick={onNavigate} className="flex h-12 items-center gap-3 rounded-lg px-3 text-[15px] font-medium active:bg-surface-hover">
      {icon}
      {children}
    </Link>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <rect width="24" height="24" rx="6" fill="var(--accent)" />
      <path d="M7 16.5V7.5h5.2a3 3 0 0 1 0 6H7m5-.2 4.5 3.2" fill="none" stroke="var(--accent-text)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
