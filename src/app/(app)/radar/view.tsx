"use client";

import { History, ImageOff, Radar, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DecisionBadge, VerdictBadge } from "@/components/radar/badges";
import { CaptureImport } from "@/components/radar/capture-import";
import { PageHeader } from "@/components/shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { RESEARCH_BATCHES } from "@/data/research";
import { useImportResearch, useRadarItems, useResearchRuns } from "@/lib/data/hooks";
import { chosenPrice, radarPricing } from "@/lib/data/radar";
import type { RadarItem, RadarVerdict } from "@/lib/data/types";
import { usePricingContext } from "@/lib/data/use-pricing-context";
import { formatCents } from "@/lib/money";
import { cn } from "@/lib/cn";

const FILTERS: { key: RadarVerdict | "tous"; label: string }[] = [
  { key: "tous", label: "Tous" },
  { key: "recommande", label: "Recommandés" },
  { key: "a_tester", label: "À tester" },
  { key: "deconseille", label: "Déconseillés" },
];

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

export function RadarView() {
  const items = useRadarItems();
  const runs = useResearchRuns();
  const importBatch = useImportResearch();
  const [filter, setFilter] = useState<RadarVerdict | "tous">("tous");

  const pending = useMemo(
    () => RESEARCH_BATCHES.filter((b) => runs.data && !runs.data.some((r) => r.ref === b.run.ref)),
    [runs.data],
  );

  const visible = (items.data ?? []).filter((i) => filter === "tous" || i.verdict === filter);
  const counts = (items.data ?? []).reduce<Record<string, number>>((acc, i) => {
    acc[i.verdict] = (acc[i.verdict] ?? 0) + 1;
    return acc;
  }, {});

  async function runImport() {
    try {
      let total = 0;
      for (const b of pending) total += await importBatch.mutateAsync(b);
      toast.success(`${total} fiches ajoutées au radar`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import impossible");
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Produits" title="Product Radar"
        description="Les produits recherchés et analysés par l'agent, avec leurs sources."
        actions={
          <div className="flex flex-wrap gap-2">
            <CaptureImport />
            <Button asChild>
              <Link href="/radar/historique">
                <History />
                Historique
              </Link>
            </Button>
          </div>
        }
      />

      {pending.length > 0 ? (
        <Card className="mb-6 border-accent/40 bg-accent-soft/40">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <Sparkles className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-medium text-text">
                  {pending.length === 1 ? "Une nouvelle recherche est prête" : `${pending.length} nouvelles recherches sont prêtes`}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {pending.map((b) => `${b.run.title} (${DATE.format(new Date(b.run.started_at))}, ${b.items.length} fiches)`).join(" · ")}
                </p>
              </div>
            </div>
            <Button variant="primary" onClick={runImport} disabled={importBatch.isPending}>
              {importBatch.isPending ? "Import…" : "Ajouter au radar"}
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="mb-4 flex gap-1 overflow-x-auto" role="tablist" aria-label="Filtrer par avis">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            role="tab"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "h-8 shrink-0 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150",
              filter === f.key ? "bg-surface text-text shadow-sm ring-1 ring-border" : "text-muted hover:text-text",
            )}
          >
            {f.label}
            {f.key !== "tous" && counts[f.key] ? <span className="ml-1.5 text-faint tabular">{counts[f.key]}</span> : null}
          </button>
        ))}
      </div>

      {items.error ? <ErrorState error={items.error} /> : null}
      {items.isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : items.data?.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Radar />}
            title="Aucun produit dans le radar"
            description={
              pending.length
                ? "Ajoutez la recherche prête ci-dessus pour voir les fiches."
                : "Les recherches de l'agent apparaîtront ici avec leurs sources."
            }
          />
        </Card>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((item) => (
            <li key={item.id}>
              <RadarCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function RadarCard({ item }: { item: RadarItem }) {
  const ctx = usePricingContext();
  const pricing = ctx.settings ? radarPricing(item, ctx.settings, ctx.channel) : null;
  const price = pricing ? chosenPrice(item, pricing.suggestions) : null;
  const profit = pricing && price !== null ? pricing.suggestions.find((s) => s.price === price)?.profit : undefined;

  return (
    <Link
      href={`/radar/${item.id}`}
      className="group flex h-full gap-3 rounded-xl border border-border bg-surface p-3 shadow-sm transition-[border-color,transform] duration-150 ease-out hover:border-border-strong active:scale-[0.99]"
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-lg bg-bg-subtle">
        {item.reference_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.reference_image_url} alt="" className="size-full object-cover" loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <div className="flex size-full items-center justify-center text-faint">
            <ImageOff className="size-5" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <VerdictBadge verdict={item.verdict} />
          <DecisionBadge decision={item.decision} />
          {item.category ? <span className="truncate text-xs text-faint">{item.category}</span> : null}
        </div>
        <p className="line-clamp-2 text-sm font-medium text-text">{item.name}</p>
        <p className="truncate text-xs text-muted">{item.supplier_name ?? "Fournisseur non identifié"}</p>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xs">
          {pricing ? (
            <>
              <span className="text-muted">
                Revient <span className="tabular font-medium text-text">{formatCents(pricing.cost.landedCost)}</span>
              </span>
              {price !== null ? (
                <span className="text-muted">
                  Prix conseillé <span className="tabular font-medium text-text">{formatCents(price)}</span>
                </span>
              ) : null}
              {profit ? (
                <span className={cn("tabular font-medium", profit.netProfit >= 0 ? "text-positive" : "text-negative")}>
                  {formatCents(profit.netProfit)} net
                </span>
              ) : null}
            </>
          ) : (
            <Badge tone="warning">Prix d&apos;achat non vérifié</Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
