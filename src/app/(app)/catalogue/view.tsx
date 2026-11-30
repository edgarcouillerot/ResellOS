"use client";

import { Link2, Package, Search } from "lucide-react";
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
        eyebrow="Produits"
        title="Catalogue"
        description="Tous les produits étudiés, commandés ou en vente."
        actions={
          <Button asChild variant="gold">
            <Link href="/catalogue/nouveau">
              <Link2 /> Ajouter par lien
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input
              type="search"
              placeholder="Rechercher (titre, marque, description)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 pl-10"
              aria-label="Rechercher dans le catalogue"
            />
          </div>
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="h-11 w-auto" aria-label="Trier">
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
      {!products.data ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Package />}
            title={deferred || status ? "Aucun produit ne correspond" : "Le catalogue est vide"}
            description={deferred || status ? "Modifiez la recherche ou le filtre." : "Collez le lien d'un produit : la fiche se crée toute seule."}
            action={
              !deferred && !status ? (
                <Button asChild variant="gold">
                  <Link href="/catalogue/nouveau">
                    <Link2 /> Ajouter un produit
                  </Link>
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <ul className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const cost = costByProduct.get(p.id);
            return (
              <li key={p.id}>
                <Link
                  href={`/catalogue/${p.id}`}
                  className="lift flex h-full flex-col rounded-2xl border border-border bg-surface p-4 shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,var(--hero-via),var(--hero-to))] font-display text-2xl text-[#f3dfa8]">
                      {p.title.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[15px] leading-snug font-semibold">{p.title}</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted">
                        {[p.category, p.brand].filter(Boolean).join(" · ") || "Sans catégorie"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                    <div className="flex gap-5">
                      <div>
                        <p className="text-[11px] text-faint">Coût de revient</p>
                        <p className="tabular text-[15px] font-semibold">{cost !== undefined ? formatCents(cost) : "—"}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-faint">Prix visé</p>
                        <p className="tabular text-[15px] font-semibold text-accent">
                          {p.target_price_cents !== null ? formatCents(p.target_price_cents) : "—"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={p.status} />
                      <span className="text-[11px] text-faint">{DATE.format(new Date(p.updated_at))}</span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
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
        "press h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-medium transition-colors duration-100",
        active ? "border-accent bg-accent text-accent-text shadow-sm" : "border-border bg-surface text-muted hover:text-text",
      )}
    >
      {children}
    </button>
  );
}
