"use client";

import { ArrowUpRight, Factory, Link2, LogOut, MoreHorizontal, Plus, Receipt, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useCurrentMember } from "@/lib/data/hooks";
import { getRepository } from "@/lib/data/repository";
import { DATA_BACKEND } from "@/lib/supabase/env";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./command-palette";
import { NAV_GROUPS, NAV_ITEMS, isActive } from "./nav";
import { ThemeToggle } from "./theme-toggle";

const MOBILE_TABS = ["/", "/catalogue", "/radar"];
const MOBILE_LABELS: Record<string, string> = { "/": "Accueil", "/catalogue": "Catalogue", "/radar": "Radar" };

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

  if (!checked) return <div className="min-h-dvh" aria-busy="true" />;

  if (!isLoading && member === undefined) {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-center">
        <div className="max-w-sm">
          <p className="font-display text-3xl">Accès non activé</p>
          <p className="mt-2 text-sm text-muted">
            L&apos;espace est limité à deux associés actifs. Demandez à l&apos;administrateur d&apos;activer votre compte.
          </p>
          <button className="mt-4 text-sm text-accent underline" onClick={signOut}>
            Se déconnecter
          </button>
        </div>
      </div>
    );
  }

  const initial = member?.display_name.slice(0, 1).toUpperCase();

  return (
    <div className="flex min-h-dvh">
      {/* Navigation latérale (ordinateur) */}
      <aside className="glass sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col border-r border-border/70 md:flex">
        <Link href="/" className="flex h-[72px] items-center gap-3 px-6">
          <Logo />
          <span className="font-display text-[26px] leading-none tracking-tight">ResellOS</span>
        </Link>

        <div className="flex flex-col gap-2 px-4 pb-4">
          <Link
            href="/catalogue/nouveau"
            className="press group flex h-11 items-center gap-2.5 rounded-2xl bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] px-4 text-[14px] font-semibold text-[#1d1608] shadow-[inset_0_1px_0_rgb(255_255_255/0.45),var(--shadow-gold)]"
          >
            <Plus className="size-4" />
            <span className="flex-1">Ajouter un produit</span>
            <Link2 className="size-4 opacity-60 transition-transform duration-200 ease-out group-hover:rotate-[-12deg]" />
          </Link>
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex h-10 items-center gap-2 rounded-xl border border-border bg-surface/70 px-3 text-[13px] text-faint transition-colors hover:border-border-strong"
          >
            <Search className="size-4" />
            <span className="flex-1 text-left">Rechercher</span>
            <kbd className="rounded-md border border-border bg-bg-subtle px-1.5 font-mono text-[10px]">⌘K</kbd>
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 pt-2" aria-label="Navigation principale">
          {NAV_GROUPS.map((g) => (
            <div key={g.id}>
              <p className="mb-1.5 px-3 text-[10.5px] font-semibold tracking-[0.16em] text-faint uppercase">{g.label}</p>
              <div className="flex flex-col gap-0.5">
                {NAV_ITEMS.filter((n) => n.group === g.id).map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-[background-color,color,box-shadow] duration-150",
                        active
                          ? "bg-surface text-text shadow-md ring-1 ring-border"
                          : "text-muted hover:bg-surface/60 hover:text-text",
                      )}
                    >
                      {active ? (
                        <span className="absolute top-2.5 bottom-2.5 -left-3 w-[3px] rounded-r-full bg-gold" aria-hidden />
                      ) : null}
                      <item.icon className={cn("size-[18px]", active ? "text-accent" : "text-faint")} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="m-3 flex items-center gap-2.5 rounded-2xl border border-border bg-surface/80 p-2.5 shadow-sm">
          <Avatar initial={initial} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold">{member?.display_name}</p>
            <p className="text-[11px] text-faint">{member?.role === "admin" ? "Administrateur" : "Associé"}</p>
          </div>
          <ThemeToggle />
          <button
            onClick={signOut}
            className="press rounded-lg p-2 text-faint hover:bg-surface-hover hover:text-text"
            aria-label="Se déconnecter"
          >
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
        <header className="glass pt-safe sticky top-0 z-30 border-b border-border/60 md:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2.5">
              <Logo />
              <span className="font-display text-[24px] leading-none">ResellOS</span>
            </Link>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPaletteOpen(true)}
                className="press rounded-full p-2.5 text-muted active:bg-surface-hover"
                aria-label="Rechercher"
              >
                <Search className="size-5" />
              </button>
              <Avatar initial={initial} small />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-36 md:px-10 md:pt-10 md:pb-16">
          <div key={pathname} className="enter">
            {children}
          </div>
        </main>

        {/* Barre d'onglets flottante (téléphone) */}
        <nav
          className="fixed inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 md:hidden"
          aria-label="Navigation mobile"
        >
          <div className="glass grid h-[64px] grid-cols-5 items-center rounded-[26px] border border-border/80 shadow-lg">
            {MOBILE_TABS.slice(0, 2).map((href) => (
              <TabLink key={href} href={href} pathname={pathname} />
            ))}
            <button onClick={() => setAddOpen(true)} className="flex items-center justify-center" aria-label="Ajouter">
              <span className="press flex size-[52px] -translate-y-3 items-center justify-center rounded-full bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] text-[#1d1608] shadow-[inset_0_1px_0_rgb(255_255_255/0.5),var(--shadow-gold)] ring-4 ring-bg">
                <Plus className="size-6" strokeWidth={2.4} />
              </span>
            </button>
            <TabLink href="/radar" pathname={pathname} />
            <button
              onClick={() => setMoreOpen(true)}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium",
                ["/fournisseurs", "/rentabilite", "/depenses", "/journal", "/parametres"].some((h) => isActive(pathname, h))
                  ? "text-accent"
                  : "text-faint",
              )}
            >
              <MoreHorizontal className="size-[22px]" />
              Plus
            </button>
          </div>
        </nav>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <Dialog open={addOpen} onOpenChange={setAddOpen} title="Ajouter">
        <div className="stagger flex flex-col gap-2 pb-2">
          <SheetTile
            href="/catalogue/nouveau"
            onNavigate={() => setAddOpen(false)}
            icon={<Link2 />}
            title="Un produit"
            subtitle="Collez un lien, l'app remplit le reste"
            highlight
          />
          <SheetTile
            href="/depenses?nouvelle=1"
            onNavigate={() => setAddOpen(false)}
            icon={<Receipt />}
            title="Une dépense"
            subtitle="Achat, port, douane, emballage…"
          />
          <SheetTile
            href="/fournisseurs?nouveau=1"
            onNavigate={() => setAddOpen(false)}
            icon={<Factory />}
            title="Un fournisseur"
            subtitle="Site, délais, fiabilité"
          />
        </div>
      </Dialog>

      <Dialog open={moreOpen} onOpenChange={setMoreOpen} title="Menu">
        <div className="flex flex-col gap-1 pb-2">
          {NAV_ITEMS.filter((n) => !MOBILE_TABS.includes(n.href)).map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMoreOpen(false)}
              className="flex h-13 items-center gap-3 rounded-xl px-3 text-[16px] font-medium active:bg-surface-hover"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-bg-subtle text-accent">
                <n.icon className="size-[18px]" />
              </span>
              {n.label}
            </Link>
          ))}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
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
      className={cn(
        "relative flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors",
        active ? "text-accent" : "text-faint",
      )}
    >
      <item.icon className="size-[22px]" strokeWidth={active ? 2.2 : 1.8} />
      {MOBILE_LABELS[href]}
      {active ? <span className="absolute bottom-1 size-1 rounded-full bg-gold" aria-hidden /> : null}
    </Link>
  );
}

function SheetTile({
  href,
  icon,
  title,
  subtitle,
  onNavigate,
  highlight,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  subtitle: string;
  onNavigate: () => void;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "press flex items-center gap-3.5 rounded-2xl border p-3.5",
        highlight ? "border-gold/40 bg-gold-soft" : "border-border bg-surface",
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5",
          highlight ? "bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] text-[#1d1608]" : "bg-accent-soft text-accent",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block truncate text-[13px] text-muted">{subtitle}</span>
      </span>
      <ArrowUpRight className="size-4 text-faint" />
    </Link>
  );
}

function Avatar({ initial, small }: { initial?: string; small?: boolean }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--hero-via),var(--hero-to))] font-display text-[#f3dfa8] ring-2 ring-gold/40",
        small ? "size-8 text-base" : "size-9 text-lg",
      )}
      aria-hidden
    >
      {initial}
    </span>
  );
}

/** Monogramme : « R » doré sur émeraude, coin biseauté. */
export function Logo({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const bg = `logo-bg-${id}`;
  const gold = `logo-gold-${id}`;
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} aria-hidden>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14684f" />
          <stop offset="1" stopColor="#0a2a21" />
        </linearGradient>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e3b0" />
          <stop offset="0.5" stopColor="#d9b66a" />
          <stop offset="1" stopColor="#a87d2f" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${bg})`} />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke={`url(#${gold})`} strokeOpacity="0.55" />
      <path
        d="M10 23V9h6.6a4.3 4.3 0 0 1 0 8.6H10m6.4-.2L22.5 23"
        fill="none"
        stroke={`url(#${gold})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
