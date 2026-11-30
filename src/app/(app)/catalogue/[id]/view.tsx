"use client";

import { AlertTriangle, ArrowLeft, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ProfitBreakdownTable } from "@/components/pricing/breakdown";
import { PriceSuggestions } from "@/components/pricing/suggestions";
import { ProductForm } from "@/components/products/product-form";
import { StatusBadge } from "@/components/products/status-badge";
import { OfferDialog } from "@/components/products/offer-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ConfirmButton } from "@/components/ui/confirm";
import { Dialog } from "@/components/ui/dialog";
import { Field, MoneyInput, Textarea } from "@/components/ui/field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import {
  useChannels,
  useDeleteOffer,
  useDeleteProduct,
  useOffers,
  useProduct,
  useSelectOffer,
  useSettings,
  useSuppliers,
  useUpdateProduct,
} from "@/lib/data/hooks";
import { parseMarketPrices } from "@/lib/data/schemas";
import type { Product } from "@/lib/data/types";
import { centsToInput, eurosToCents, formatCents } from "@/lib/money";
import { saleDefaults, taxFromSettings, unitCostFromOffer } from "@/lib/pricing/context";
import { breakEvenPrice, computeProfit, suggestPrices } from "@/lib/pricing/engine";
import { cn } from "@/lib/cn";

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const product = useProduct(id);
  const update = useUpdateProduct();
  const remove = useDeleteProduct();
  const [editing, setEditing] = useState(false);

  if (product.error) return <ErrorState error={product.error} />;
  if (product.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!product.data) {
    return (
      <EmptyState
        title="Produit introuvable"
        description="Il a peut-être été supprimé par votre associé."
        action={
          <Button asChild size="sm">
            <Link href="/catalogue">Retour au catalogue</Link>
          </Button>
        }
      />
    );
  }
  const p = product.data;

  return (
    <>
      <Link href="/catalogue" className="mb-3 inline-flex items-center gap-1 text-sm text-muted hover:text-text">
        <ArrowLeft className="size-4" /> Catalogue
      </Link>
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[2.1rem] leading-[1.05] md:text-5xl">{p.title}</h1>
            <StatusBadge status={p.status} />
          </div>
          <p className="mt-1 text-sm text-muted">{[p.category, p.brand].filter(Boolean).join(" · ") || "Sans catégorie"}</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setEditing(true)}>
            <Pencil /> Modifier
          </Button>
          <ConfirmButton
            variant="secondary"
            size="md"
            ariaLabel="Supprimer le produit"
            title="Supprimer ce produit ?"
            description="Le produit et ses offres fournisseurs seront supprimés. Les dépenses liées sont conservées."
            onConfirm={async () => {
              try {
                await remove.mutateAsync(p.id);
                toast.success("Produit supprimé");
                router.replace("/catalogue");
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Erreur");
              }
            }}
          >
            <Trash2 />
          </ConfirmButton>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <InfoCard product={p} />
          <OffersCard product={p} />
        </div>
        <div className="flex flex-col gap-4">
          <PricingCard key={`${p.target_price_cents}|${p.market_prices_cents.join(",")}`} product={p} />
        </div>
      </div>

      <Dialog open={editing} onOpenChange={setEditing} title="Modifier le produit" className="md:max-w-2xl">
        <ProductForm
          initial={p}
          submitLabel="Enregistrer"
          onCancel={() => setEditing(false)}
          onSubmit={async (values) => {
            try {
              await update.mutateAsync({ id: p.id, patch: values });
              toast.success("Modifications enregistrées");
              setEditing(false);
            } catch (e) {
              toast.error(e instanceof Error ? e.message : "Erreur");
            }
          }}
        />
      </Dialog>
    </>
  );
}

function InfoCard({ product: p }: { product: Product }) {
  return (
    <Card>
      <CardHeader title="Informations" />
      <CardBody className="flex flex-col gap-4 text-sm">
        {p.description ? <p className="whitespace-pre-line leading-relaxed">{p.description}</p> : <p className="text-muted">Pas de description.</p>}
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Info label="Dimensions" value={p.dimensions} />
          <Info label="Poids" value={p.weight_g !== null ? `${p.weight_g} g` : null} />
        </dl>
        <div className="grid gap-4 sm:grid-cols-2">
          <List label="Caractéristiques vérifiées" items={p.verified_features} />
          <List label="Accessoires inclus" items={p.included_accessories} />
        </div>
        {p.notes ? (
          <div>
            <p className="mb-1 text-xs text-faint">Notes internes</p>
            <p className="whitespace-pre-line">{p.notes}</p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="mt-0.5">{value ?? <span className="text-faint">—</span>}</dd>
    </div>
  );
}

function List({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="mb-1 text-xs text-faint">{label}</p>
      {items.length ? (
        <ul className="list-disc space-y-0.5 pl-4">
          {items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      ) : (
        <p className="text-faint">—</p>
      )}
    </div>
  );
}

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });

function OffersCard({ product }: { product: Product }) {
  const offers = useOffers(product.id);
  const suppliers = useSuppliers();
  const select = useSelectOffer();
  const del = useDeleteOffer();
  const [adding, setAdding] = useState(false);
  const supplierName = (id: string | null) => suppliers.data?.find((s) => s.id === id)?.name ?? "Fournisseur non renseigné";

  return (
    <Card>
      <CardHeader
        title="Offres fournisseurs"
        description="Prix relevés à une date donnée. L'offre retenue sert au calcul de rentabilité."
        action={
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus /> Ajouter
          </Button>
        }
      />
      {offers.error ? <ErrorState error={offers.error} className="m-4" /> : null}
      {offers.data && offers.data.length === 0 ? (
        <EmptyState title="Aucune offre" description="Ajoutez le prix d'un fournisseur pour calculer le coût de revient." />
      ) : (
        <ul className="divide-y divide-border">
          {offers.data?.map((o) => {
            const c = unitCostFromOffer(o);
            return (
              <li key={o.id} className={cn("flex gap-3 px-4 py-3", o.is_selected && "bg-accent-soft/50")}>
                <input
                  type="radio"
                  name={`offer-${product.id}`}
                  checked={o.is_selected}
                  onChange={() => select.mutate({ productId: product.id, offerId: o.id })}
                  className="mt-1 size-4 accent-[var(--accent)]"
                  aria-label={`Retenir l'offre de ${supplierName(o.supplier_id)}`}
                />
                <div className="min-w-0 flex-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{supplierName(o.supplier_id)}</span>
                    {o.is_selected ? <Badge tone="accent">Retenue</Badge> : null}
                    <Badge>{o.origin === "manuel" ? "Saisie manuelle" : o.origin === "api" ? "API" : "Import"}</Badge>
                    {o.url ? (
                      <a href={o.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-xs text-accent hover:underline">
                        Lien <ExternalLink className="size-3" />
                      </a>
                    ) : null}
                  </div>
                  <p className="tabular mt-1 text-muted">
                    {formatCents(o.unit_price_cents)} × {o.quantity} · port {formatCents(o.inbound_shipping_cents)} · douane{" "}
                    {formatCents(o.customs_duty_cents)}/u
                    {o.other_costs_cents ? ` · autres ${formatCents(o.other_costs_cents)}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-faint">Relevé le {DATE.format(new Date(o.observed_at))}</p>
                </div>
                <div className="text-right">
                  <p className="tabular text-sm font-semibold">{formatCents(c.landedCost)}</p>
                  <p className="text-[11px] text-faint">par unité</p>
                </div>
                <ConfirmButton
                  size="icon"
                  ariaLabel="Supprimer l'offre"
                  title="Supprimer cette offre ?"
                  description="Le relevé de prix sera supprimé."
                  onConfirm={async () => {
                    try {
                      await del.mutateAsync(o.id);
                    } catch (e) {
                      toast.error(e instanceof Error ? e.message : "Erreur");
                    }
                  }}
                >
                  <Trash2 />
                </ConfirmButton>
              </li>
            );
          })}
        </ul>
      )}
      {adding ? (
        <OfferDialog productId={product.id} open onOpenChange={setAdding} hasSelected={offers.data?.some((o) => o.is_selected) ?? false} />
      ) : null}
    </Card>
  );
}

function PricingCard({ product }: { product: Product }) {
  const settings = useSettings();
  const channels = useChannels();
  const offers = useOffers(product.id);
  const update = useUpdateProduct();
  const [price, setPrice] = useState(product.target_price_cents !== null ? centsToInput(product.target_price_cents) : "");
  const [market, setMarket] = useState(product.market_prices_cents.map(centsToInput).join(" "));

  const selected = offers.data?.find((o) => o.is_selected);
  const channel = channels.data?.find((c) => c.id === product.target_channel_id) ?? null;
  const parsedMarket = useMemo(() => parseMarketPrices(market), [market]);

  const priceCents = useMemo(() => {
    try {
      return price.trim() ? eurosToCents(price) : null;
    } catch {
      return null;
    }
  }, [price]);

  if (settings.error) return <ErrorState error={settings.error} />;
  if (!settings.data || !offers.data) return <Skeleton className="h-80 w-full" />;

  if (!selected) {
    return (
      <Card>
        <CardHeader title="Rentabilité" />
        <EmptyState title="Aucune offre retenue" description="Ajoutez une offre fournisseur et retenez-la pour obtenir le coût de revient et les prix conseillés." />
      </Card>
    );
  }

  const tax = taxFromSettings(settings.data);
  const sale = saleDefaults(settings.data, channel);
  const unit = unitCostFromOffer(selected);
  const breakEven = breakEvenPrice(unit.landedCost, sale, tax);
  const suggestions = suggestPrices(unit.landedCost, sale, tax, parsedMarket.cents, {
    competitifBp: settings.data.target_margin_competitif_bp,
    standardBp: settings.data.target_margin_standard_bp,
    superieurBp: settings.data.target_margin_superieur_bp,
  });
  const profit = priceCents !== null ? computeProfit(unit.landedCost, { ...sale, salePrice: priceCents }, tax) : null;

  const save = async (patch: Partial<Product>, message: string) => {
    try {
      await update.mutateAsync({ id: product.id, patch });
      toast.success(message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur");
    }
  };

  return (
    <Card>
      <CardHeader title="Rentabilité" description={`Canal : ${channel?.name ?? "non défini (aucun frais de plateforme)"}`} />
      <CardBody className="flex flex-col gap-5">
        {channel && !channel.fees_verified ? (
          <div className="flex gap-2 rounded-lg bg-warning-soft px-3 py-2 text-xs text-warning">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            <span>
              Les frais de « {channel.name} » ne sont pas vérifiés. Renseignez-les dans{" "}
              <Link href="/parametres" className="underline">
                Paramètres
              </Link>
              .
            </span>
          </div>
        ) : null}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-bg-subtle p-3">
            <p className="text-xs text-muted">Coût de revient</p>
            <p className="tabular mt-0.5 text-lg font-semibold">{formatCents(unit.landedCost)}</p>
          </div>
          <div className="rounded-lg bg-bg-subtle p-3">
            <p className="text-xs text-muted">Seuil de rentabilité</p>
            <p className="tabular mt-0.5 text-lg font-semibold">{breakEven !== null ? formatCents(breakEven) : "Impossible"}</p>
          </div>
        </div>

        <Field
          label="Prix de marché relevés"
          htmlFor="market"
          hint={
            parsedMarket.invalid.length
              ? `Ignorés : ${parsedMarket.invalid.join(", ")}`
              : "Prix d'annonces comparables, séparés par des espaces (ex. 12,90 15 18,50). Il en faut 3 pour un conseil basé sur le marché."
          }
        >
          <Textarea id="market" rows={2} value={market} onChange={(e) => setMarket(e.target.value)} className="min-h-0" />
        </Field>
        {market !== product.market_prices_cents.map(centsToInput).join(" ") ? (
          <Button size="sm" className="-mt-3 self-start" onClick={() => save({ market_prices_cents: parsedMarket.cents }, "Relevés enregistrés")}>
            Enregistrer les relevés
          </Button>
        ) : null}

        <div>
          <p className="mb-2 text-[13px] font-medium">Prix conseillés</p>
          <PriceSuggestions suggestions={suggestions} currentPrice={priceCents} onApply={(c) => setPrice(centsToInput(c))} />
        </div>

        <Field label="Prix de vente envisagé" htmlFor="price">
          <MoneyInput id="price" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0,00" />
        </Field>
        {profit ? <ProfitBreakdownTable p={profit} /> : null}
        {priceCents !== product.target_price_cents ? (
          <Button
            variant="primary"
            disabled={price.trim() !== "" && priceCents === null}
            onClick={() => save({ target_price_cents: priceCents }, "Prix enregistré")}
          >
            Enregistrer ce prix
          </Button>
        ) : null}
        <Link href={`/rentabilite?produit=${product.id}`} className="text-center text-xs text-accent hover:underline">
          Simuler d&apos;autres scénarios
        </Link>
      </CardBody>
    </Card>
  );
}
