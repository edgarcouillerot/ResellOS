"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProfitBreakdownTable } from "@/components/pricing/breakdown";
import { PriceSuggestions } from "@/components/pricing/suggestions";
import { PageHeader } from "@/components/shell/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, MoneyInput, PercentInput, Select } from "@/components/ui/field";
import { ErrorState, Skeleton } from "@/components/ui/states";
import { useChannels, useOffers, useProduct, useSettings } from "@/lib/data/hooks";
import { bpToPercentInput, parseMarketPrices, percentToBp } from "@/lib/data/schemas";
import type { Channel, VatRegime, WorkspaceSettings } from "@/lib/data/types";
import { centsToInput, eurosToCents, formatBp, formatCents } from "@/lib/money";
import {
  breakEvenPrice,
  computeProfit,
  computeUnitCost,
  salesNeeded,
  scenarioGrid,
  suggestPrices,
} from "@/lib/pricing/engine";
import { cn } from "@/lib/cn";

type Form = Record<
  | "unitPrice"
  | "quantity"
  | "inboundShipping"
  | "customs"
  | "otherCosts"
  | "salePrice"
  | "feePct"
  | "feeFixed"
  | "packaging"
  | "outbound"
  | "returnPct"
  | "returnCost"
  | "socialPct"
  | "vatPct"
  | "fixedToRecover"
  | "market",
  string
> & { vatRegime: VatRegime };

function safeCents(v: string): number | null {
  try {
    return eurosToCents(v || "0");
  } catch {
    return null;
  }
}

export function Simulator() {
  const params = useSearchParams();
  const productId = params.get("produit") ?? "";
  const settings = useSettings();
  const channels = useChannels();
  const product = useProduct(productId);
  const offers = useOffers(productId || undefined);

  if (settings.error) return <ErrorState error={settings.error} />;
  const loading = !settings.data || !channels.data || (productId !== "" && (product.isLoading || offers.isLoading));
  if (loading) return <Skeleton className="h-96 w-full" />;

  // Pré-remplissage à partir des réglages et, si fourni, du produit
  const s = settings.data!;
  const offer = productId ? offers.data?.find((o) => o.is_selected) : undefined;
  const p = productId ? product.data : null;
  const ch = channels.data!.find((c) => c.id === p?.target_channel_id);
  const initial: Form = {
    unitPrice: offer ? centsToInput(offer.unit_price_cents) : "",
    quantity: offer ? String(offer.quantity) : "1",
    inboundShipping: offer ? centsToInput(offer.inbound_shipping_cents) : "0",
    customs: centsToInput(offer?.customs_duty_cents ?? s.default_customs_duty_cents),
    otherCosts: offer ? centsToInput(offer.other_costs_cents) : "0",
    salePrice: p?.target_price_cents ? centsToInput(p.target_price_cents) : "",
    feePct: bpToPercentInput(ch?.fee_bp ?? 0),
    feeFixed: centsToInput(ch?.fee_fixed_cents ?? 0),
    packaging: centsToInput(s.default_packaging_cents),
    outbound: "0",
    returnPct: bpToPercentInput(s.default_return_rate_bp),
    returnCost: centsToInput(s.default_return_cost_cents),
    socialPct: bpToPercentInput(s.social_rate_bp),
    vatPct: bpToPercentInput(s.vat_rate_bp),
    vatRegime: s.vat_regime,
    fixedToRecover: "",
    market: p ? p.market_prices_cents.map(centsToInput).join(" ") : "",
  };
  return (
    <SimulatorBody
      key={productId}
      initial={initial}
      initialChannelId={ch?.id ?? ""}
      productTitle={p?.title}
      settings={s}
      channels={channels.data!}
    />
  );
}

function SimulatorBody({
  initial,
  initialChannelId,
  productTitle,
  settings,
  channels,
}: {
  initial: Form;
  initialChannelId: string;
  productTitle?: string;
  settings: WorkspaceSettings;
  channels: Channel[];
}) {
  const [form, setForm] = useState<Form>(initial);
  const [channelId, setChannelId] = useState(initialChannelId);

  const result = useMemo(() => {
    const c = (k: keyof Form) => safeCents(form[k] as string);
    const values = [c("unitPrice"), c("inboundShipping"), c("customs"), c("otherCosts"), c("feeFixed"), c("packaging"), c("outbound"), c("returnCost"), c("fixedToRecover")];
    const qty = parseInt(form.quantity, 10);
    if (values.some((v) => v === null) || !(qty >= 1)) return { error: "Vérifiez les montants saisis (format 12,90)." };
    const [unitPrice, inboundShipping, customs, otherCosts, feeFixed, packaging, outbound, returnCost, fixed] = values as number[];
    const unit = computeUnitCost({ unitPrice, quantity: qty, inboundShipping, customsDutyPerUnit: customs, otherSourcingCosts: otherCosts });
    const tax = { vatRegime: form.vatRegime, vatRateBp: percentToBp(form.vatPct), socialRateBp: percentToBp(form.socialPct) };
    const sale = {
      platformFeeBp: percentToBp(form.feePct),
      platformFeeFixed: feeFixed,
      packaging,
      outboundShipping: outbound,
      returnRateBp: percentToBp(form.returnPct),
      returnCost,
    };
    const salePrice = form.salePrice.trim() ? safeCents(form.salePrice) : null;
    const profit = salePrice !== null ? computeProfit(unit.landedCost, { ...sale, salePrice }, tax) : null;
    const breakEven = breakEvenPrice(unit.landedCost, sale, tax);
    const market = parseMarketPrices(form.market);
    const suggestions = suggestPrices(unit.landedCost, sale, tax, market.cents, {
      competitifBp: settings.target_margin_competitif_bp,
      standardBp: settings.target_margin_standard_bp,
      superieurBp: settings.target_margin_superieur_bp,
    });
    const center = salePrice ?? suggestions[1]?.price ?? breakEven ?? 0;
    const prices = [0.8, 0.9, 1, 1.1, 1.2].map((f) => Math.max(1, Math.round((center * f) / 10) * 10));
    const saleNoReturn = {
      platformFeeBp: sale.platformFeeBp,
      platformFeeFixed: sale.platformFeeFixed,
      packaging: sale.packaging,
      outboundShipping: sale.outboundShipping,
      returnCost: sale.returnCost,
    };
    const grid = center > 0 ? scenarioGrid(unit.landedCost, saleNoReturn, tax, [...new Set(prices)], [0, 500, 1000, 2000]) : [];
    const needed = profit ? salesNeeded(fixed, profit.netProfit) : null;
    return { unit, profit, breakEven, suggestions, grid, needed, fixed, marketInvalid: market.invalid };
  }, [form, settings]);

  const ok = "error" in result ? null : result;

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const applyChannel = (id: string) => {
    setChannelId(id);
    const ch = channels.find((c) => c.id === id);
    setForm((f) => ({ ...f, feePct: bpToPercentInput(ch?.fee_bp ?? 0), feeFixed: centsToInput(ch?.fee_fixed_cents ?? 0) }));
  };

  return (
    <>
      <PageHeader
        eyebrow="Pilotage" title="Rentabilité"
        description={
          productTitle ? `Simulation pour « ${productTitle} ». Rien n'est enregistré ici.` : "Simulateur libre. Rien n'est enregistré ici."
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Approvisionnement" />
            <CardBody className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Prix unitaire" htmlFor="s-unit">
                <MoneyInput id="s-unit" value={form.unitPrice} onChange={set("unitPrice")} />
              </Field>
              <Field label="Quantité" htmlFor="s-qty">
                <Input id="s-qty" inputMode="numeric" value={form.quantity} onChange={set("quantity")} />
              </Field>
              <Field label="Port (total)" htmlFor="s-ship">
                <MoneyInput id="s-ship" value={form.inboundShipping} onChange={set("inboundShipping")} />
              </Field>
              <Field label="Douane / article" htmlFor="s-customs">
                <MoneyInput id="s-customs" value={form.customs} onChange={set("customs")} />
              </Field>
              <Field label="Autres frais (total)" htmlFor="s-other">
                <MoneyInput id="s-other" value={form.otherCosts} onChange={set("otherCosts")} />
              </Field>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Vente" />
            <CardBody className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Canal" htmlFor="s-channel" className="col-span-2 sm:col-span-3">
                <Select id="s-channel" value={channelId} onChange={(e) => applyChannel(e.target.value)}>
                  <option value="">Saisie libre</option>
                  {channels.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                      {c.fees_verified ? "" : " (frais non vérifiés)"}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Frais plateforme" htmlFor="s-fee">
                <PercentInput id="s-fee" value={form.feePct} onChange={set("feePct")} />
              </Field>
              <Field label="Frais fixes / vente" htmlFor="s-feefixed">
                <MoneyInput id="s-feefixed" value={form.feeFixed} onChange={set("feeFixed")} />
              </Field>
              <Field label="Emballage" htmlFor="s-pack">
                <MoneyInput id="s-pack" value={form.packaging} onChange={set("packaging")} />
              </Field>
              <Field label="Expédition à notre charge" htmlFor="s-out">
                <MoneyInput id="s-out" value={form.outbound} onChange={set("outbound")} />
              </Field>
              <Field label="Taux de retour" htmlFor="s-ret">
                <PercentInput id="s-ret" value={form.returnPct} onChange={set("returnPct")} />
              </Field>
              <Field label="Coût d'un retour" htmlFor="s-retcost">
                <MoneyInput id="s-retcost" value={form.returnCost} onChange={set("returnCost")} />
              </Field>
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Fiscalité" description="Valeurs par défaut issues des Paramètres" />
            <CardBody className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Régime de TVA" htmlFor="s-vatreg">
                <Select id="s-vatreg" value={form.vatRegime} onChange={set("vatRegime")}>
                  <option value="franchise">Franchise en base</option>
                  <option value="assujetti">Assujetti</option>
                </Select>
              </Field>
              <Field label="Taux de TVA" htmlFor="s-vat">
                <PercentInput id="s-vat" value={form.vatPct} onChange={set("vatPct")} disabled={form.vatRegime === "franchise"} />
              </Field>
              <Field label="Cotisations sociales" htmlFor="s-social">
                <PercentInput id="s-social" value={form.socialPct} onChange={set("socialPct")} />
              </Field>
            </CardBody>
          </Card>
          {ok && ok.grid.length ? (
            <Card>
              <CardHeader title="Scénarios" description="Bénéfice net par vente selon le prix et le taux de retour" />
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted">
                      <th className="px-4 py-2 text-left font-medium">Prix</th>
                      {[0, 500, 1000, 2000].map((r) => (
                        <th key={r} className="px-3 py-2 text-right font-medium">
                          {formatBp(r)} retours
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[...new Set(ok.grid.map((g) => g.salePrice))].map((price) => (
                      <tr key={price} className="border-b border-border last:border-0">
                        <td className="px-4 py-2 font-medium">{formatCents(price)}</td>
                        {ok.grid
                          .filter((g) => g.salePrice === price)
                          .map((g) => (
                            <td key={g.returnRateBp} className={cn("px-3 py-2 text-right", g.profit.netProfit < 0 ? "text-negative" : "text-text")}>
                              {formatCents(g.profit.netProfit)}
                            </td>
                          ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start">
          <Card>
            <CardHeader title="Résultat" />
            <CardBody className="flex flex-col gap-4">
              {"error" in result ? (
                <ErrorState error={new Error(result.error)} />
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-bg-subtle p-3">
                      <p className="text-xs text-muted">Coût de revient</p>
                      <p className="tabular mt-0.5 text-lg font-semibold">{formatCents(result.unit.landedCost)}</p>
                    </div>
                    <div className="rounded-lg bg-bg-subtle p-3">
                      <p className="text-xs text-muted">Seuil de rentabilité</p>
                      <p className="tabular mt-0.5 text-lg font-semibold">
                        {result.breakEven !== null ? formatCents(result.breakEven) : "Impossible"}
                      </p>
                    </div>
                  </div>
                  <Field
                    label="Prix de marché relevés"
                    htmlFor="s-market"
                    hint={result.marketInvalid.length ? `Ignorés : ${result.marketInvalid.join(", ")}` : "Séparés par des espaces"}
                  >
                    <Input id="s-market" value={form.market} onChange={set("market")} placeholder="12,90 15 18,50" />
                  </Field>
                  <PriceSuggestions
                    suggestions={result.suggestions}
                    currentPrice={safeCents(form.salePrice)}
                    onApply={(c) => setForm((f) => ({ ...f, salePrice: centsToInput(c) }))}
                  />
                  <Field label="Prix de vente" htmlFor="s-price">
                    <MoneyInput id="s-price" value={form.salePrice} onChange={set("salePrice")} />
                  </Field>
                  {result.profit ? <ProfitBreakdownTable p={result.profit} /> : null}
                  <Field label="Montant à rentabiliser" htmlFor="s-fixed" hint="Ex. le capital investi : combien de ventes pour le récupérer ?">
                    <MoneyInput id="s-fixed" value={form.fixedToRecover} onChange={set("fixedToRecover")} placeholder="100,00" />
                  </Field>
                  {result.profit && result.fixed > 0 ? (
                    <p className="rounded-lg bg-bg-subtle px-3 py-2 text-sm">
                      {result.needed === null
                        ? "Impossible : le bénéfice net par vente est nul ou négatif."
                        : `${result.needed} vente${result.needed > 1 ? "s" : ""} nécessaire${result.needed > 1 ? "s" : ""} pour récupérer ${formatCents(result.fixed)}.`}
                    </p>
                  ) : null}
                </>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}
