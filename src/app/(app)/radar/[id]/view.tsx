"use client";

import { AlertTriangle, ArrowLeft, Check, ExternalLink, FolderDown, ImageOff, Undo2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ProfitBreakdownTable } from "@/components/pricing/breakdown";
import { PriceSuggestions } from "@/components/pricing/suggestions";
import { DecisionBadge, InfoStatusBadge, PriceStatusBadge, VerdictBadge } from "@/components/radar/badges";
import { ListingStudio } from "@/components/radar/listing-studio";
import { PhotoStudio } from "@/components/radar/photo-studio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, MoneyInput } from "@/components/ui/field";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/states";
import { usePromoteRadarItem, useRadarItem, useStudioAssets, useUpdateRadarItem } from "@/lib/data/hooks";
import { chosenPrice, radarPricing } from "@/lib/data/radar";
import { getRepository } from "@/lib/data/repository";
import type { RadarItem } from "@/lib/data/types";
import { usePricingContext } from "@/lib/data/use-pricing-context";
import { centsToInput, eurosToCents, formatCents } from "@/lib/money";
import { saleDefaults, taxFromSettings } from "@/lib/pricing/context";
import { computeProfit } from "@/lib/pricing/engine";
import { downloadBlob, listingText, productSheet, slugify, zipFolder } from "@/lib/studio/export";

const DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" });
const fmtDate = (iso: string | null) => (iso ? DATE.format(new Date(iso)) : "date inconnue");
const KIND = { fournisseur: "Fournisseur", concurrence: "Concurrence", reglementation: "Réglementation", plateforme: "Plateforme", autre: "Autre" };

export function RadarDetail() {
  const { id } = useParams<{ id: string }>();
  const item = useRadarItem(id);

  if (item.error) return <ErrorState error={item.error} />;
  if (item.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!item.data) {
    return (
      <EmptyState
        title="Fiche introuvable"
        action={
          <Button asChild>
            <Link href="/radar">Retour au radar</Link>
          </Button>
        }
      />
    );
  }
  return <Detail item={item.data} />;
}

function Detail({ item }: { item: RadarItem }) {
  const router = useRouter();
  const ctx = usePricingContext();
  const update = useUpdateRadarItem();
  const promote = usePromoteRadarItem();
  const assets = useStudioAssets(item.id);
  const [exporting, setExporting] = useState(false);

  const pricing = ctx.settings ? radarPricing(item, ctx.settings, ctx.channel) : null;
  const price = pricing ? chosenPrice(item, pricing.suggestions) : item.pricing.manual_price_cents ?? null;

  async function patch(p: Partial<RadarItem>, message: string) {
    try {
      await update.mutateAsync({ id: item.id, patch: p });
      toast.success(message);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Enregistrement impossible");
    }
  }

  async function retain() {
    try {
      const product = await promote.mutateAsync(item.id);
      toast.success("Ajouté au catalogue avec son offre fournisseur");
      router.push(`/catalogue/${product.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Impossible d'ajouter au catalogue");
    }
  }

  async function exportFolder() {
    setExporting(true);
    try {
      const repo = getRepository();
      const images = await Promise.all(
        (assets.data ?? []).map(async (a, i) => {
          const blob = await (await fetch(await repo.studioAssetUrl(a))).blob();
          const ext = a.storage_path.split(".").pop() ?? "jpg";
          const dir = a.kind === "composition" ? "visuels" : "photos-reference";
          return { path: `${dir}/${String(i + 1).padStart(2, "0")}-${a.slot ?? a.kind}.${ext}`, content: blob };
        }),
      );
      const name = slugify(item.name);
      const zip = await zipFolder(name, [
        { path: "fiche.md", content: productSheet(item, pricing, price) },
        { path: "annonce.txt", content: listingText(item, price) },
        ...images,
      ]);
      downloadBlob(zip, `${name}.zip`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Export impossible");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Link href="/radar" className="inline-flex w-fit items-center gap-1 text-sm text-muted hover:text-text">
          <ArrowLeft className="size-4" />
          Product Radar
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="size-28 shrink-0 overflow-hidden rounded-xl border border-border bg-bg-subtle">
            {item.reference_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.reference_image_url} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <div className="flex size-full items-center justify-center text-faint">
                <ImageOff className="size-6" />
              </div>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <VerdictBadge verdict={item.verdict} />
              <DecisionBadge decision={item.decision} />
              {item.category ? <span className="text-xs text-faint">{item.category}</span> : null}
              {item.analysis.score ? <Badge tone="neutral">Potentiel {item.analysis.score}/5</Badge> : null}
            </div>
            <h1 className="font-display text-[2.1rem] leading-[1.05] text-text md:text-5xl">{item.name}</h1>
            {item.reference_image_note ? <p className="text-xs text-muted">Image : {item.reference_image_note}</p> : null}
            <div className="flex flex-wrap gap-2 pt-1">
              {item.product_id ? (
                <Button asChild variant="primary">
                  <Link href={`/catalogue/${item.product_id}`}>Voir dans le catalogue</Link>
                </Button>
              ) : item.decision !== "ecarte" ? (
                <Button variant="primary" onClick={retain} disabled={promote.isPending}>
                  <Check />
                  {promote.isPending ? "Ajout…" : "Retenir et ajouter au catalogue"}
                </Button>
              ) : null}
              {item.decision === "ecarte" ? (
                <Button onClick={() => patch({ decision: "a_etudier" }, "Remis à l'étude")}>
                  <Undo2 />
                  Remettre à l&apos;étude
                </Button>
              ) : !item.product_id ? (
                <Button onClick={() => patch({ decision: "ecarte" }, "Fiche écartée")}>
                  <X />
                  Écarter
                </Button>
              ) : null}
              <Button onClick={exportFolder} disabled={exporting}>
                <FolderDown />
                {exporting ? "Préparation…" : "Exporter le dossier"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Fournisseur et coûts" description="Prix haut de la fourchette, port et douane répartis sur la quantité de test." />
          <CardBody className="flex flex-col gap-3 text-sm">
            <p>
              {item.supplier_url ? (
                <a href={item.supplier_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-accent hover:underline">
                  {item.supplier_name ?? "Fiche fournisseur"}
                  <ExternalLink className="size-3.5" />
                </a>
              ) : (
                <span className="text-muted">Aucun fournisseur vérifié</span>
              )}
            </p>
            <dl className="grid grid-cols-[1fr_auto_auto] items-baseline gap-x-3 gap-y-2">
              <dt className="text-muted">Prix unitaire</dt>
              <dd className="tabular text-right">
                {item.unit_price_min_cents === null
                  ? "—"
                  : item.unit_price_max_cents && item.unit_price_max_cents !== item.unit_price_min_cents
                    ? `${formatCents(item.unit_price_min_cents)} – ${formatCents(item.unit_price_max_cents)}`
                    : formatCents(item.unit_price_min_cents)}
              </dd>
              <dd>{item.unit_price_min_cents === null ? <Badge tone="negative">Non vérifié</Badge> : <PriceStatusBadge status={item.price_status} />}</dd>
              <dt className="text-muted">Port entrant (colis)</dt>
              <dd className="tabular text-right">{formatCents(item.inbound_shipping_cents)}</dd>
              <dd>
                <PriceStatusBadge status={item.shipping_status} />
              </dd>
              <dt className="text-muted">Droits et frais de douane (colis)</dt>
              <dd className="tabular text-right">{formatCents(item.customs_duty_cents)}</dd>
              <dd>
                <Badge tone="warning">Estimé</Badge>
              </dd>
              <dt className="text-muted">Minimum / quantité de test</dt>
              <dd className="tabular text-right">
                {item.moq ?? "—"} / {item.test_quantity}
              </dd>
              <dd />
              {pricing ? (
                <>
                  <dt className="border-t border-border pt-2 font-semibold">Coût de revient unitaire</dt>
                  <dd className="tabular border-t border-border pt-2 text-right font-semibold">{formatCents(pricing.cost.landedCost)}</dd>
                  <dd className="border-t border-border pt-2" />
                </>
              ) : null}
            </dl>
            {item.price_observed_at ? <p className="text-xs text-faint">Prix relevé le {fmtDate(item.price_observed_at)}.</p> : null}
            {item.availability ? <p className="text-xs text-muted">Disponibilité : {item.availability}</p> : null}
          </CardBody>
        </Card>

        <PriceCard item={item} price={price} pricing={pricing} onPatch={patch} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Description et caractéristiques" description="Telles qu'annoncées par la source, avec leur statut." />
          <CardBody className="flex flex-col gap-3">
            {item.description ? <p className="text-sm leading-relaxed text-text">{item.description}</p> : null}
            {item.characteristics.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {item.characteristics.map((c) => (
                  <li key={c.label} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                    <span className="text-muted">{c.label}</span>
                    <span className="flex items-center gap-2 text-right">
                      {c.value}
                      <InfoStatusBadge status={c.status} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aucune caractéristique relevée.</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Concurrence" description="Seuls les produits réellement équivalents comptent dans le prix de marché." />
          <CardBody>
            {item.competition.length ? (
              <ul className="flex flex-col divide-y divide-border">
                {item.competition.map((c, i) => (
                  <li key={i} className="flex flex-col gap-1 py-2 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      {c.url ? (
                        <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-text hover:underline">
                          {c.label}
                          <ExternalLink className="size-3 text-faint" />
                        </a>
                      ) : (
                        <span>{c.label}</span>
                      )}
                      <span className="tabular font-medium">{formatCents(c.price_cents)}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
                      <Badge tone={c.comparable ? "positive" : "neutral"}>{c.comparable ? "Comparable" : "Non équivalent"}</Badge>
                      <span>
                        {c.condition} · relevé le {fmtDate(c.observed_at)}
                      </span>
                    </div>
                    {c.note ? <p className="text-xs text-muted">{c.note}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Aucun prix concurrent n&apos;a pu être relevé. Les prix proposés reposent sur vos objectifs de marge.</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Analyse et risques" />
        <CardBody className="grid gap-6 md:grid-cols-2">
          <dl className="flex flex-col gap-3 text-sm">
            {(
              [
                ["Potentiel", item.analysis.potential],
                ["Demande", item.analysis.demand],
                ["Positionnement", item.analysis.positioning],
                ["Saisonnalité", item.analysis.seasonality],
              ] as const
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-medium text-muted">{k}</dt>
                  <dd className="mt-0.5 leading-relaxed">{v}</dd>
                </div>
              ))}
          </dl>
          <div>
            <p className="text-xs font-medium text-muted">Risques</p>
            {item.risks.length ? (
              <ul className="mt-1 flex flex-col gap-2">
                {item.risks.map((r) => (
                  <li key={r} className="flex gap-2 text-sm leading-relaxed">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                    {r}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">Aucun risque identifié.</p>
            )}
          </div>
        </CardBody>
      </Card>

      <ListingStudio item={item} price={price} />
      <PhotoStudio item={item} />

      <Card>
        <CardHeader title="Sources" description="Pages réellement consultées pour cette fiche." />
        <CardBody>
          <ul className="flex flex-col divide-y divide-border">
            {item.sources.map((s) => (
              <li key={s.url + s.label} className="flex flex-col gap-1 py-2 text-sm sm:flex-row sm:items-baseline sm:justify-between">
                <a href={s.url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1 text-text hover:underline">
                  <span className="truncate">{s.label}</span>
                  <ExternalLink className="size-3 shrink-0 text-faint" />
                </a>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
                  <Badge tone="neutral">{KIND[s.kind]}</Badge>
                  <Badge tone={s.status === "lu" ? "positive" : "warning"}>{s.status === "lu" ? "Lu" : "Lu en partie"}</Badge>
                  {fmtDate(s.observed_at)}
                </span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}

function PriceCard({
  item,
  price,
  pricing,
  onPatch,
}: {
  item: RadarItem;
  price: number | null;
  pricing: ReturnType<typeof radarPricing>;
  onPatch: (p: Partial<RadarItem>, message: string) => Promise<void>;
}) {
  const ctx = usePricingContext();
  const [manual, setManual] = useState(item.pricing.manual_price_cents ? centsToInput(item.pricing.manual_price_cents) : "");

  if (!pricing || !ctx.settings) {
    return (
      <Card>
        <CardHeader title="Prix de vente" />
        <CardBody>
          <p className="text-sm text-muted">
            {ctx.isLoading ? "Chargement des réglages…" : "Prix d'achat non vérifié : aucun calcul de rentabilité possible tant que le fournisseur n'est pas confirmé."}
          </p>
        </CardBody>
      </Card>
    );
  }

  let manualCents: number | null = null;
  let manualError: string | undefined;
  try {
    manualCents = manual.trim() ? eurosToCents(manual) : null;
    if (manualCents !== null && manualCents <= 0) manualError = "Le prix doit être positif";
  } catch (e) {
    manualError = e instanceof Error ? e.message : "Montant invalide";
  }

  const profit = price !== null ? computeProfit(pricing.cost.landedCost, { ...saleDefaults(ctx.settings, ctx.channel), salePrice: price }, taxFromSettings(ctx.settings)) : null;
  const setPrice = (cents: number | null, message: string) =>
    onPatch({ pricing: { ...item.pricing, manual_price_cents: cents } }, message);

  return (
    <Card>
      <CardHeader
        title="Prix de vente et rentabilité"
        description={ctx.channel ? `Frais du canal « ${ctx.channel.name} »` : "Aucun canal configuré : frais de plateforme à 0"}
      />
      <CardBody className="flex flex-col gap-4">
        <PriceSuggestions
          suggestions={pricing.suggestions}
          currentPrice={price}
          onApply={(p) => {
            setManual(centsToInput(p));
            void setPrice(p, "Prix retenu");
          }}
        />
        {item.pricing.rationale ? (
          <p className="rounded-lg bg-bg-subtle p-3 text-sm leading-relaxed">
            <span className="font-medium">Pourquoi ce palier : </span>
            {item.pricing.rationale}
          </p>
        ) : null}
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Prix choisi à la main" htmlFor="manual-price" error={manualError} className="w-44">
            <MoneyInput id="manual-price" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="0,00" aria-invalid={!!manualError} />
          </Field>
          <Button
            variant="primary"
            disabled={!!manualError || manualCents === (item.pricing.manual_price_cents ?? null)}
            onClick={() => setPrice(manualCents, manualCents === null ? "Prix recommandé rétabli" : "Prix enregistré")}
          >
            Enregistrer le prix
          </Button>
          {item.pricing.manual_price_cents ? (
            <Button
              variant="ghost"
              onClick={() => {
                setManual("");
                void setPrice(null, "Prix recommandé rétabli");
              }}
            >
              Revenir au prix recommandé
            </Button>
          ) : null}
        </div>
        {profit ? (
          <div className="border-t border-border pt-3">
            <p className="mb-1 text-xs font-medium text-muted">
              Détail à {formatCents(profit.salePrice)} {item.pricing.manual_price_cents ? "(prix saisi)" : "(prix recommandé)"}
            </p>
            <ProfitBreakdownTable p={profit} />
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
