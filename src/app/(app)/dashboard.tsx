"use client";

import { ArrowRight, ArrowUpRight, Eye, EyeOff, Link2, Package, Receipt, SlidersHorizontal, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import {
  useAudit,
  useCurrentMember,
  useExpenses,
  useMembers,
  useOffers,
  useProducts,
  useSettings,
} from "@/lib/data/hooks";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_ORDER, SOURCING_CATEGORIES } from "@/lib/data/labels";
import { usePricingContext } from "@/lib/data/use-pricing-context";
import { formatCents } from "@/lib/money";
import { saleDefaults, taxFromSettings, unitCostFromOffer } from "@/lib/pricing/context";
import { computeProfit } from "@/lib/pricing/engine";
import { cn } from "@/lib/cn";
import { describeAudit } from "./journal/describe";

type WidgetId = "budget" | "associes" | "pipeline" | "depenses-mois" | "activite";
const WIDGETS: { id: WidgetId; label: string }[] = [
  { id: "budget", label: "Budget et chiffres clés" },
  { id: "pipeline", label: "Parcours des produits" },
  { id: "depenses-mois", label: "Dépenses par mois" },
  { id: "associes", label: "Dépenses par associé" },
  { id: "activite", label: "Activité récente" },
];

const euros = (n: number) => formatCents(Math.round(n));

function readHidden(key: string): WidgetId[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(key) ?? "[]");
  } catch {
    return [];
  }
}

function useHiddenWidgets(userId: string | undefined) {
  const storageKey = `resellos-dashboard-${userId ?? "anon"}`;
  const [state, setState] = useState(() => ({ key: storageKey, hidden: readHidden(storageKey) }));
  // Changement d'utilisateur : relecture pendant le rendu (motif recommandé par React)
  if (state.key !== storageKey) setState({ key: storageKey, hidden: readHidden(storageKey) });
  const hidden = state.hidden;
  const setHidden = (fn: (prev: WidgetId[]) => WidgetId[]) => setState((s) => ({ ...s, hidden: fn(s.hidden) }));
  const toggle = (id: WidgetId) => {
    setHidden((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });
  };
  return { hidden, toggle };
}

function greeting(d: Date) {
  const h = d.getHours();
  if (h < 5 || h >= 18) return "Bonsoir";
  return "Bonjour";
}

const DAY_FMT = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });

export function Dashboard() {
  const { member } = useCurrentMember();
  const { hidden, toggle } = useHiddenWidgets(member?.id);
  const [customizing, setCustomizing] = useState(false);
  const show = (id: WidgetId) => !hidden.includes(id);
  const [now] = useState(() => new Date());
  const firstName = member?.display_name.split(" ")[0];

  return (
    <>
      <PageHeader
        eyebrow={DAY_FMT.format(now)}
        title={firstName ? `${greeting(now)}, ${firstName}.` : "Tableau de bord"}
        description="Votre activité en un coup d'œil, calculée à partir de vos vraies données."
        actions={
          <Button
            size="sm"
            variant={customizing ? "primary" : "secondary"}
            onClick={() => setCustomizing((v) => !v)}
            className="hidden sm:inline-flex"
          >
            <SlidersHorizontal /> {customizing ? "Terminé" : "Personnaliser"}
          </Button>
        }
      />
      {customizing ? (
        <div className="enter mb-5 flex flex-wrap gap-2">
          {WIDGETS.map((w) => (
            <button
              key={w.id}
              onClick={() => toggle(w.id)}
              aria-pressed={show(w.id)}
              className={cn(
                "press flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                show(w.id) ? "border-accent/30 bg-accent-soft text-accent" : "border-border bg-surface text-muted",
              )}
            >
              {show(w.id) ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              {w.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className="stagger grid gap-4 md:gap-5 lg:grid-cols-3">
        {show("budget") ? <HeroWidget /> : null}
        <QuickAddCard className={show("budget") ? "" : "lg:col-span-3"} />
        {show("budget") ? <KpiRow /> : null}
        {show("pipeline") ? <PipelineWidget /> : null}
        {show("depenses-mois") ? <MonthlyExpensesWidget /> : null}
        {show("associes") ? <PartnersWidget /> : null}
        {show("activite") ? <ActivityWidget /> : null}
      </div>
    </>
  );
}

/* ───────────── Carte héros : budget restant + bénéfice potentiel ───────────── */

function HeroWidget() {
  const settings = useSettings();
  const expenses = useExpenses();
  if (settings.error || expenses.error) return <ErrorState error={settings.error ?? expenses.error} className="lg:col-span-2" />;
  if (!settings.data || !expenses.data) return <Skeleton className="h-[260px] rounded-3xl lg:col-span-2" />;
  const budget = settings.data.commercial_budget_cents;
  const spent = expenses.data.filter((e) => SOURCING_CATEGORIES.includes(e.category)).reduce((s, e) => s + e.amount_cents, 0);
  const remaining = budget - spent;
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  return (
    <section className="grain sheen relative overflow-hidden rounded-3xl bg-[linear-gradient(140deg,var(--hero-from),var(--hero-via)_50%,var(--hero-to))] p-6 text-[#f4efe2] shadow-lg md:p-8 lg:col-span-2">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-[radial-gradient(circle,rgb(217_182_106/0.35),transparent_65%)] blur-2xl" />
      <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-[#d9b66a] uppercase">
            <span className="live-dot size-1.5 rounded-full bg-[#d9b66a] text-[#d9b66a]" aria-hidden />
            Budget commercial
          </h2>
          <p className={cn("mt-3 font-display text-[56px] leading-none tracking-tight md:text-[76px]", remaining < 0 ? "text-[#ffb4a5]" : "text-gold-gradient")}>
            <CountUp value={remaining} format={euros} className="tabular" />
          </p>
          <p className="mt-3 text-[14px] text-[#f4efe2]/70">
            restants sur {formatCents(budget)} · {formatCents(spent)} engagés
          </p>
        </div>
        <ProfitPotential />
      </div>
      <div className="relative mt-7">
        <div
          className="h-2 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Part du budget engagée"
        >
          <div
            className={cn(
              "grow-x h-full rounded-full",
              pct >= 90 ? "bg-[#ff8f7a]" : "bg-[linear-gradient(90deg,#b48a3a,#f3dfa8)]",
            )}
            style={{ width: `${Math.max(pct, 1.5)}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[12px] text-[#f4efe2]/55">
          <span>{pct} % engagé</span>
          <span>Achats, échantillons, port et douane</span>
        </div>
      </div>
    </section>
  );
}

/** Bénéfice net si chaque produit actif au prix fixé se vend une fois, avec le canal et les réglages réels. */
function ProfitPotential() {
  const products = useProducts();
  const offers = useOffers();
  const { settings, channel } = usePricingContext();
  const result = useMemo(() => {
    if (!products.data || !offers.data || !settings) return null;
    const selected = new Map(offers.data.filter((o) => o.is_selected).map((o) => [o.product_id, o]));
    const tax = taxFromSettings(settings);
    const sale = saleDefaults(settings, channel);
    let total = 0;
    let count = 0;
    for (const p of products.data) {
      if (p.status === "vendu" || p.status === "archive" || p.target_price_cents === null) continue;
      const offer = selected.get(p.id);
      if (!offer) continue;
      total += computeProfit(unitCostFromOffer(offer).landedCost, { ...sale, salePrice: p.target_price_cents }, tax).netProfit;
      count += 1;
    }
    return { total, count };
  }, [products.data, offers.data, settings, channel]);

  if (!result) return <Skeleton className="h-20 w-56 bg-white/10" />;
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md md:w-[260px] md:shrink-0">
      <p className="flex items-center gap-1.5 text-[12px] text-[#f4efe2]/70">
        <Sparkles className="size-3.5 text-[#d9b66a]" /> Bénéfice net potentiel
      </p>
      {result.count > 0 ? (
        <>
          <p className="mt-1.5 font-display text-4xl leading-none">
            <CountUp value={result.total} format={euros} className="tabular" />
          </p>
          <p className="mt-1.5 text-[12px] text-[#f4efe2]/60">
            {result.count} produit{result.count > 1 ? "s" : ""} avec prix fixé, une vente chacun
          </p>
        </>
      ) : (
        <p className="mt-1.5 text-[13px] leading-snug text-[#f4efe2]/75">
          Fixez un prix de vente sur une fiche produit pour voir ce qu&apos;elle rapportera.
        </p>
      )}
    </div>
  );
}

/* ───────────── Ajout express : coller un lien depuis l'accueil ───────────── */

function QuickAddCard({ className }: { className?: string }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const go = (value: string) => {
    const v = value.trim();
    router.push(v ? `/catalogue/nouveau?lien=${encodeURIComponent(v)}` : "/catalogue/nouveau");
  };
  return (
    <section
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-3xl border border-gold/30 bg-[linear-gradient(160deg,var(--gold-soft),var(--surface)_70%)] p-6 shadow-md",
        className,
      )}
    >
      <div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] text-[#1d1608] shadow-[var(--shadow-gold)]">
          <Link2 className="size-5" />
        </span>
        <h2 className="mt-4 font-display text-[30px] leading-[1.05]">Ajout express</h2>
        <p className="mt-1.5 text-[14px] text-muted">Collez le lien d&apos;un produit. L&apos;application remplit la fiche.</p>
      </div>
      <form
        className="mt-5 flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          go(url);
        }}
      >
        <label htmlFor="quick-link" className="sr-only">
          Lien du produit
        </label>
        <input
          id="quick-link"
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (/^https?:\/\//i.test(text.trim())) {
              e.preventDefault();
              go(text);
            }
          }}
          className="h-12 w-full rounded-2xl border border-border bg-surface px-4 text-[15px] shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-gold focus:ring-4 focus:ring-gold/20"
        />
        <Button type="submit" variant="primary" size="lg" className="w-full">
          Ajouter <ArrowRight />
        </Button>
      </form>
    </section>
  );
}

/* ───────────── Chiffres clés ───────────── */

function KpiRow() {
  const products = useProducts();
  const expenses = useExpenses();
  const today = new Date();
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const active = products.data?.filter((p) => p.status !== "archive" && p.status !== "vendu").length;
  const onSale = products.data?.filter((p) => p.status === "en_vente").length;
  const sold = products.data?.filter((p) => p.status === "vendu").length;
  const monthSpent = expenses.data?.filter((e) => e.spent_on.startsWith(month)).reduce((s, e) => s + e.amount_cents, 0);
  const tiles = [
    { label: "Produits suivis", value: active, href: "/catalogue" },
    { label: "En vente", value: onSale, href: "/catalogue?statut=en_vente" },
    { label: "Vendus", value: sold, href: "/catalogue?statut=vendu" },
    { label: "Dépensé ce mois", value: monthSpent, href: "/depenses", money: true },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-3 lg:grid-cols-4">
      {tiles.map((t) => (
        <Link
          key={t.label}
          href={t.href}
          className="lift group relative rounded-2xl border border-border bg-surface p-4 shadow-sm md:p-5"
        >
          <p className="flex items-center justify-between text-[13px] text-muted">
            {t.label}
            <ArrowUpRight className="size-4 text-faint opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          </p>
          {t.value === undefined ? (
            <Skeleton className="mt-3 h-9 w-20" />
          ) : (
            <p className="mt-2 font-display text-[40px] leading-none tracking-tight">
              <CountUp value={t.value} format={t.money ? euros : undefined} className="tabular" />
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}

/* ───────────── Parcours des produits ───────────── */

function PipelineWidget() {
  const products = useProducts();
  if (products.error) return <ErrorState error={products.error} className="lg:col-span-3" />;
  if (!products.data) return <Skeleton className="h-44 rounded-2xl lg:col-span-3" />;
  const steps = PRODUCT_STATUS_ORDER.filter((s) => s !== "archive");
  const counts = steps.map((s) => ({ status: s, count: products.data.filter((p) => p.status === s).length }));
  const max = Math.max(1, ...counts.map((c) => c.count));
  return (
    <Card className="lg:col-span-3">
      <CardHeader
        title="Parcours des produits"
        description="De l'idée à la vente : où en est chaque produit"
        action={
          <Link href="/catalogue" className="flex items-center gap-1 text-[13px] font-medium text-accent hover:underline">
            Catalogue <ArrowRight className="size-3.5" />
          </Link>
        }
      />
      {products.data.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title="Aucun produit pour l'instant"
          description="Collez le lien d'un produit : la fiche se crée en quelques secondes."
          action={
            <Button asChild variant="gold" size="md">
              <Link href="/catalogue/nouveau">
                <Link2 /> Ajouter un produit
              </Link>
            </Button>
          }
        />
      ) : (
        <CardBody>
          <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {counts.map((c, i) => (
              <li key={c.status}>
                <Link
                  href={`/catalogue?statut=${c.status}`}
                  className="lift flex h-full flex-col rounded-2xl border border-border bg-bg/60 p-3"
                >
                  <span className="text-[11px] font-medium text-faint tabular">0{i + 1}</span>
                  <span className="mt-1 font-display text-[34px] leading-none tabular">{c.count}</span>
                  <span className="mt-1 text-[12px] font-medium text-muted">{PRODUCT_STATUS_LABELS[c.status]}</span>
                  <span className="mt-3 h-1 overflow-hidden rounded-full bg-bg-subtle">
                    <span
                      className="grow-x block h-full rounded-full bg-[linear-gradient(90deg,var(--accent),var(--gold))]"
                      style={{ width: `${(c.count / max) * 100}%` }}
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </CardBody>
      )}
    </Card>
  );
}

/* ───────────── Dépenses par mois ───────────── */

const MONTH_FMT = new Intl.DateTimeFormat("fr-FR", { month: "short" });

function MonthlyExpensesWidget() {
  const expenses = useExpenses();
  const data = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const total = (expenses.data ?? []).filter((e) => e.spent_on.startsWith(key)).reduce((s, e) => s + e.amount_cents, 0);
      return { mois: MONTH_FMT.format(d).replace(".", ""), total: total / 100 };
    });
  }, [expenses.data]);
  if (expenses.error) return <ErrorState error={expenses.error} className="lg:col-span-2" />;
  if (!expenses.data) return <Skeleton className="h-72 rounded-2xl lg:col-span-2" />;
  return (
    <Card className="lg:col-span-2">
      <CardHeader title="Dépenses par mois" description="6 derniers mois, en euros" />
      {expenses.data.length === 0 ? (
        <EmptyState icon={<Receipt />} title="Aucune dépense" description="Les dépenses enregistrées apparaîtront ici." />
      ) : (
        <CardBody className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="spend-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--gold)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="mois" tickLine={false} axisLine={false} fontSize={12} stroke="var(--text-faint)" />
              <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--text-faint)" />
              <Tooltip
                cursor={{ stroke: "var(--border-strong)" }}
                formatter={(v) => [formatCents(Math.round(Number(v) * 100)), "Dépenses"]}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 14,
                  fontSize: 12,
                  color: "var(--text)",
                  boxShadow: "var(--shadow-md)",
                }}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="var(--gold)"
                strokeWidth={2.5}
                fill="url(#spend-fill)"
                animationDuration={1200}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardBody>
      )}
    </Card>
  );
}

/* ───────────── Associés ───────────── */

function PartnersWidget() {
  const members = useMembers();
  const expenses = useExpenses();
  if (members.error || expenses.error) return <ErrorState error={members.error ?? expenses.error} />;
  if (!members.data || !expenses.data) return <Skeleton className="h-72 rounded-2xl" />;
  const active = members.data.filter((m) => m.active);
  const total = expenses.data.reduce((s, e) => s + e.amount_cents, 0);
  return (
    <Card>
      <CardHeader
        title="Dépenses par associé"
        description="Montants avancés par chacun"
        action={
          <Link href="/depenses" className="text-[13px] font-medium text-accent hover:underline">
            Détail
          </Link>
        }
      />
      <CardBody className="flex flex-col gap-4">
        {active.map((m) => {
          const paid = expenses.data.filter((e) => e.paid_by === m.id).reduce((s, e) => s + e.amount_cents, 0);
          const share = total > 0 ? Math.round((paid / total) * 100) : 0;
          return (
            <div key={m.id} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--hero-via),var(--hero-to))] font-display text-lg text-[#f3dfa8]">
                {m.display_name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-medium">{m.display_name}</span>
                  <span className="tabular font-semibold">{formatCents(paid)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                  <div className="grow-x h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
                </div>
              </div>
            </div>
          );
        })}
        {total === 0 ? <p className="text-sm text-muted">Aucune dépense enregistrée.</p> : null}
      </CardBody>
    </Card>
  );
}

/* ───────────── Activité ───────────── */

function ActivityWidget() {
  const audit = useAudit(8);
  const members = useMembers();
  if (audit.error) return <ErrorState error={audit.error} className="lg:col-span-3" />;
  if (!audit.data) return <Skeleton className="h-48 rounded-2xl lg:col-span-3" />;
  return (
    <Card className="lg:col-span-3">
      <CardHeader
        title="Activité récente"
        action={
          <Link href="/journal" className="flex items-center gap-1 text-[13px] font-medium text-accent hover:underline">
            Journal <ArrowRight className="size-3.5" />
          </Link>
        }
      />
      {audit.data.length === 0 ? (
        <EmptyState title="Aucune activité" description="Chaque action des associés sera listée ici." />
      ) : (
        <ol className="relative px-5 pb-4">
          {audit.data.map((a) => (
            <li key={a.id} className="relative border-l border-border py-2.5 pl-5 text-sm">
              <span className="absolute top-[15px] -left-[4.5px] size-2 rounded-full bg-gold ring-4 ring-surface" aria-hidden />
              {describeAudit(a, members.data ?? [])}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
