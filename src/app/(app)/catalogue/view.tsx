"use client";

import { Package, Plus, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { StatusBadge } from "@/components/products/status-badge";
import { PageHeader } from "@/components/shell/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { useOffers, useProducts } from "@/lib/data/hooks";
import { PRODUCT_STATUS_LABELS, PRODUCT_STATUS_ORDER } from "@/lib/data/labels";
import type { ProductStatus } from "@/lib/data/types";
import { formatCents } from "@/lib/money";
import { unitCostFromOffer } from "@/lib/pricing/context";
import { cn } from "@/lib/cn";

type SortKey = "recent" | "titre" | "cout";
const DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

export function CatalogueView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const status = (params.get("statut") as ProductStatus | null) ?? undefined;
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [sort, setSort] = useState<SortKey>("recent");
  const deferred = useDeferredValue(search);
  const products = useProducts({ search: deferred.length >= 2 ? deferred : undefined, status: status ?? "actifs" });
  const offers = useOffers();

  const costByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of offers.data ?? []) if (o.is_selected) map.set(o.product_id, unitCostFromOffer(o).landedCost);
    return map;
  }, [offers.data]);

  const list = useMemo(() => {
    const l = [...(products.data ?? [])];
    if (sort === "titre") l.sort((a, b) => a.title.localeCompare(b.title, "fr"));
    if (sort === "cout") l.sort((a, b) => (costByProduct.get(a.id) ?? Infinity) - (costByProduct.get(b.id) ?? Infinity));
    return l;
  }, [products.data, sort, costByProduct]);

  const setStatus = (s: ProductStatus | null) => {
    const next = new URLSearchParams(params);
    if (s) next.set("statut", s);
    else next.delete("statut");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <>
      <PageHeader
        title="Catalogue"
        description="Tous les produits étudiés, commandés ou en vente."
        actions={
          <Button asChild variant="primary">
            <Link href="/catalogue/nouveau">
              <Plus /> Nouveau produit
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
            <Input
              type="search"
              placeholder="Rechercher (titre, marque, description)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Rechercher dans le catalogue"
            />
          </div>
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="w-auto" aria-label="Trier">
            <option value="recent">Récents</option>
            <option value="titre">Titre A→Z</option>
            <option value="cout">Coût de revient</option>
          </Select>
        </div>
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="group" aria-label="Filtrer par étape">
          <Chip active={!status} onClick={() => setStatus(null)}>
            Actifs
          </Chip>
          {PRODUCT_STATUS_ORDER.map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
              {PRODUCT_STATUS_LABELS[s]}
            </Chip>
          ))}
        </div>
      </div>

      {products.error ? <ErrorState error={products.error} /> : null}
      <Card>
        {!products.data ? (
          <div className="flex flex-col gap-3 p-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={<Package />}
            title={deferred || status ? "Aucun produit ne correspond" : "Le catalogue est vide"}
            description={deferred || status ? "Modifiez la recherche ou le filtre." : "Ajoutez un produit pour calculer sa rentabilité."}
            action={
              !deferred && !status ? (
                <Button asChild variant="primary" size="sm">
                  <Link href="/catalogue/nouveau">Ajouter un produit</Link>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {list.map((p) => {
              const cost = costByProduct.get(p.id);
              return (
                <li key={p.id}>
                  <Link
                    href={`/catalogue/${p.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors duration-100 hover:bg-surface-hover"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {[p.category, p.brand].filter(Boolean).join(" · ") || "Sans catégorie"}
                      </p>
                    </div>
                    <div className="hidden w-28 text-right text-sm tabular sm:block">
                      {cost !== undefined ? formatCents(cost) : <span className="text-faint">—</span>}
                      <p className="text-[11px] text-faint">coût de revient</p>
                    </div>
                    <div className="hidden w-20 text-right text-xs text-faint md:block">{DATE.format(new Date(p.updated_at))}</div>
                    <StatusBadge status={p.status} />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {products.data && list.length > 0 ? (
        <p className="mt-2 text-xs text-faint">
          {list.length} produit{list.length > 1 ? "s" : ""}
        </p>
      ) : null}
    </>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-8 shrink-0 rounded-full border px-3 text-[13px] font-medium transition-colors duration-100",
        active ? "border-text bg-text text-bg" : "border-border bg-surface text-muted hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
