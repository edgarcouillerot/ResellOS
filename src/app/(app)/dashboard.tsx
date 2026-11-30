"use client";

import { ArrowRight, Eye, EyeOff, Package, Receipt, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useAudit, useCurrentMember, useExpenses, useMembers, useProducts, useSettings } from "@/lib/data/hooks";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_ORDER, SOURCING_CATEGORIES } from "@/lib/data/labels";
import { formatCents } from "@/lib/money";
import { cn } from "@/lib/cn";
import { describeAudit } from "./journal/describe";

type WidgetId = "budget" | "associes" | "pipeline" | "depenses-mois" | "activite";
const WIDGETS: { id: WidgetId; label: string }[] = [
  { id: "budget", label: "Budget commercial" },
  { id: "associes", label: "Dépenses par associé" },
  { id: "pipeline", label: "Produits par étape" },
  { id: "depenses-mois", label: "Dépenses par mois" },
  { id: "activite", label: "Activité récente" },
];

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

export function Dashboard() {
  const { member } = useCurrentMember();
  const { hidden, toggle } = useHiddenWidgets(member?.id);
  const [customizing, setCustomizing] = useState(false);
  const show = (id: WidgetId) => !hidden.includes(id);

  return (
    <>
      <PageHeader
        title={member ? `Bonjour ${member.display_name.split(" ")[0]}` : "Tableau de bord"}
        description="Situation réelle de l'activité, à partir des données saisies."
        actions={
          <Button size="sm" variant={customizing ? "primary" : "secondary"} onClick={() => setCustomizing((v) => !v)}>
            <SlidersHorizontal /> {customizing ? "Terminé" : "Personnaliser"}
          </Button>
        }
      />
      {customizing ? (
        <Card className="mb-4">
          <CardBody className="flex flex-wrap gap-2">
            {WIDGETS.map((w) => (
              <button
                key={w.id}
                onClick={() => toggle(w.id)}
                aria-pressed={show(w.id)}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] transition-colors",
                  show(w.id) ? "border-accent bg-accent-soft text-accent" : "border-border text-muted",
                )}
              >
                {show(w.id) ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                {w.label}
              </button>
            ))}
          </CardBody>
        </Card>
      ) : null}
      <div className="grid items-start gap-4 md:grid-cols-2">
        {show("budget") ? <BudgetWidget /> : null}
        {show("associes") ? <PartnersWidget /> : null}
        {show("pipeline") ? <PipelineWidget /> : null}
        {show("depenses-mois") ? <MonthlyExpensesWidget /> : null}
        {show("activite") ? <ActivityWidget /> : null}
      </div>
    </>
  );
}

function BudgetWidget() {
  const settings = useSettings();
  const expenses = useExpenses();
  if (settings.error || expenses.error) return <ErrorState error={settings.error ?? expenses.error} />;
  if (!settings.data || !expenses.data) return <WidgetSkeleton />;
  const budget = settings.data.commercial_budget_cents;
  const spent = expenses.data
    .filter((e) => SOURCING_CATEGORIES.includes(e.category))
    .reduce((s, e) => s + e.amount_cents, 0);
  const remaining = budget - spent;
  const pct = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
  return (
    <Card>
      <CardHeader title="Budget commercial" description="Achats, échantillons, port et douane imputés au capital de départ" />
      <CardBody>
        <p className={cn("tabular text-3xl font-semibold tracking-tight", remaining < 0 ? "text-negative" : "text-text")}>
          {formatCents(remaining)}
        </p>
        <p className="mt-1 text-sm text-muted">
          restants sur {formatCents(budget)} · {formatCents(spent)} engagés
        </p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-bg-subtle" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Part du budget engagée">
          <div
            className={cn("h-full rounded-full transition-[width] duration-500 ease-out", pct >= 90 ? "bg-negative" : "bg-accent")}
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardBody>
    </Card>
  );
}

function PartnersWidget() {
  const members = useMembers();
  const expenses = useExpenses();
  if (members.error || expenses.error) return <ErrorState error={members.error ?? expenses.error} />;
  if (!members.data || !expenses.data) return <WidgetSkeleton />;
  const active = members.data.filter((m) => m.active);
  const total = expenses.data.reduce((s, e) => s + e.amount_cents, 0);
  return (
    <Card>
      <CardHeader
        title="Dépenses par associé"
        description="Montants avancés par chacun, toutes catégories"
        action={
          <Link href="/depenses" className="text-xs text-accent hover:underline">
            Détail
          </Link>
        }
      />
      <CardBody className="flex flex-col gap-3">
        {active.map((m) => {
          const paid = expenses.data.filter((e) => e.paid_by === m.id).reduce((s, e) => s + e.amount_cents, 0);
          const share = total > 0 ? Math.round((paid / total) * 100) : 0;
          return (
            <div key={m.id}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-medium">{m.display_name}</span>
                <span className="tabular">{formatCents(paid)}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                <div className="h-full rounded-full bg-accent" style={{ width: `${share}%` }} />
              </div>
            </div>
          );
        })}
        {total === 0 ? <p className="text-sm text-muted">Aucune dépense enregistrée.</p> : null}
      </CardBody>
    </Card>
  );
}

function PipelineWidget() {
  const products = useProducts();
  if (products.error) return <ErrorState error={products.error} />;
  if (!products.data) return <WidgetSkeleton />;
  const counts = PRODUCT_STATUS_ORDER.filter((s) => s !== "archive").map((s) => ({
    status: s,
    count: products.data.filter((p) => p.status === s).length,
  }));
  return (
    <Card>
      <CardHeader
        title="Produits par étape"
        action={
          <Link href="/catalogue" className="text-xs text-accent hover:underline">
            Catalogue
          </Link>
        }
      />
      {products.data.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title="Aucun produit"
          description="Ajoutez votre premier produit pour suivre son avancement."
          action={
            <Button asChild variant="primary" size="sm">
              <Link href="/catalogue/nouveau">Ajouter un produit</Link>
            </Button>
          }
        />
      ) : (
        <CardBody className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {counts.map((c) => (
            <Link
              key={c.status}
              href={`/catalogue?statut=${c.status}`}
              className="rounded-lg border border-border px-2 py-2.5 text-center transition-colors hover:bg-surface-hover"
            >
              <p className="tabular text-xl font-semibold">{c.count}</p>
              <p className="mt-0.5 text-[11px] text-muted">{PRODUCT_STATUS_LABELS[c.status]}</p>
            </Link>
          ))}
        </CardBody>
      )}
    </Card>
  );
}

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
  if (expenses.error) return <ErrorState error={expenses.error} />;
  if (!expenses.data) return <WidgetSkeleton />;
  return (
    <Card>
      <CardHeader title="Dépenses par mois" description="6 derniers mois, en euros" />
      {expenses.data.length === 0 ? (
        <EmptyState icon={<Receipt />} title="Aucune dépense" description="Les dépenses enregistrées apparaîtront ici." />
      ) : (
        <CardBody className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 0, left: -18, bottom: 0 }}>
              <XAxis dataKey="mois" tickLine={false} axisLine={false} fontSize={11} stroke="var(--text-faint)" />
              <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="var(--text-faint)" />
              <Tooltip
                cursor={{ fill: "var(--surface-hover)" }}
                formatter={(v) => [formatCents(Math.round(Number(v) * 100)), "Dépenses"]}
                contentStyle={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "var(--text)",
                }}
              />
              <Bar dataKey="total" fill="var(--accent)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      )}
    </Card>
  );
}

function ActivityWidget() {
  const audit = useAudit(8);
  const members = useMembers();
  if (audit.error) return <ErrorState error={audit.error} />;
  if (!audit.data) return <WidgetSkeleton />;
  return (
    <Card>
      <CardHeader
        title="Activité récente"
        action={
          <Link href="/journal" className="flex items-center gap-1 text-xs text-accent hover:underline">
            Journal <ArrowRight className="size-3" />
          </Link>
        }
      />
      {audit.data.length === 0 ? (
        <EmptyState title="Aucune activité" description="Chaque action des associés sera listée ici." />
      ) : (
        <ul className="divide-y divide-border">
          {audit.data.map((a) => (
            <li key={a.id} className="px-4 py-2.5 text-sm">
              {describeAudit(a, members.data ?? [])}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function WidgetSkeleton() {
  return (
    <Card>
      <CardBody className="flex flex-col gap-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-2 w-full" />
      </CardBody>
    </Card>
  );
}
