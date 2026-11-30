import { applyRateBp, roundCents, type Cents } from "@/lib/money";

/**
 * Moteur de rentabilité de ResellOS.
 *
 * Vocabulaire (ne jamais les confondre) :
 * - Chiffre d'affaires (CA) : prix de vente encaissé, hors TVA collectée.
 * - Marge brute : CA − coût de revient de la marchandise (achat + approvisionnement).
 * - Bénéfice net : marge brute − frais de vente (plateforme, emballage,
 *   expédition à notre charge, provision retours) − cotisations sociales.
 *
 * Tous les montants sont en centimes, tous les taux en points de base.
 */

export type VatRegime = "franchise" | "assujetti";

export interface CostInputs {
  /** Prix unitaire payé au fournisseur, TTC tel que facturé. */
  unitPrice: Cents;
  /** Nombre d'unités dans la commande fournisseur (pour répartir les frais). */
  quantity: number;
  /** Frais de port de la commande fournisseur, total. */
  inboundShipping: Cents;
  /** Droits de douane par article. Hors UE : 3 € + 2 € de frais par catégorie et par colis, à répartir sur les articles. */
  customsDutyPerUnit: Cents;
  /** Autres frais d'approvisionnement de la commande, total (échantillon, frais bancaires…). */
  otherSourcingCosts: Cents;
}

export interface SaleInputs {
  /** Prix affiché à l'acheteur. */
  salePrice: Cents;
  /** Frais de plateforme : pourcentage du prix de vente. */
  platformFeeBp: number;
  /** Frais de plateforme : montant fixe par vente. */
  platformFeeFixed: Cents;
  /** Emballage par vente. */
  packaging: Cents;
  /** Expédition payée par nous (0 si l'acheteur paie le port, cas Vinted). */
  outboundShipping: Cents;
  /** Taux de retour estimé. */
  returnRateBp: number;
  /** Coût d'un retour (port retour + perte éventuelle). */
  returnCost: Cents;
}

export interface TaxInputs {
  vatRegime: VatRegime;
  /** Taux de TVA appliqué à la vente si assujetti (2000 = 20 %). */
  vatRateBp: number;
  /** Cotisations sociales micro-entreprise sur le CA (vente de marchandises). */
  socialRateBp: number;
}

export interface UnitCost {
  purchase: Cents;
  inboundShippingShare: Cents;
  customsDuty: Cents;
  otherCostsShare: Cents;
  /** Coût de revient d'une unité. */
  landedCost: Cents;
}

export interface ProfitBreakdown {
  salePrice: Cents;
  vatCollected: Cents;
  /** CA hors taxes. */
  revenue: Cents;
  landedCost: Cents;
  grossMargin: Cents;
  platformFees: Cents;
  packaging: Cents;
  outboundShipping: Cents;
  returnProvision: Cents;
  socialContributions: Cents;
  netProfit: Cents;
  /** Bénéfice net / CA, en points de base. */
  netMarginBp: number;
}

function assertNonNegative(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} doit être un nombre positif ou nul`);
  }
}

export function computeUnitCost(input: CostInputs): UnitCost {
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new Error("La quantité doit être un entier supérieur ou égal à 1");
  }
  assertNonNegative("Le prix unitaire", input.unitPrice);
  assertNonNegative("Le port fournisseur", input.inboundShipping);
  assertNonNegative("Les droits de douane", input.customsDutyPerUnit);
  assertNonNegative("Les autres frais", input.otherSourcingCosts);

  const inboundShippingShare = roundCents(input.inboundShipping / input.quantity);
  const otherCostsShare = roundCents(input.otherSourcingCosts / input.quantity);
  const landedCost =
    input.unitPrice + inboundShippingShare + input.customsDutyPerUnit + otherCostsShare;
  return {
    purchase: input.unitPrice,
    inboundShippingShare,
    customsDuty: input.customsDutyPerUnit,
    otherCostsShare,
    landedCost,
  };
}

export function computeProfit(
  landedCost: Cents,
  sale: SaleInputs,
  tax: TaxInputs,
): ProfitBreakdown {
  assertNonNegative("Le prix de vente", sale.salePrice);
  const vatCollected =
    tax.vatRegime === "assujetti"
      ? roundCents((sale.salePrice * tax.vatRateBp) / (10_000 + tax.vatRateBp))
      : 0;
  const revenue = sale.salePrice - vatCollected;
  const grossMargin = revenue - landedCost;
  const platformFees =
    sale.salePrice > 0 ? applyRateBp(sale.salePrice, sale.platformFeeBp) + sale.platformFeeFixed : 0;
  const returnProvision = applyRateBp(sale.returnCost, sale.returnRateBp);
  const socialContributions = applyRateBp(revenue, tax.socialRateBp);
  const netProfit =
    grossMargin -
    platformFees -
    sale.packaging -
    sale.outboundShipping -
    returnProvision -
    socialContributions;
  const netMarginBp = revenue > 0 ? Math.round((netProfit * 10_000) / revenue) : 0;

  return {
    salePrice: sale.salePrice,
    vatCollected,
    revenue,
    landedCost,
    grossMargin,
    platformFees,
    packaging: sale.packaging,
    outboundShipping: sale.outboundShipping,
    returnProvision,
    socialContributions,
    netProfit,
    netMarginBp,
  };
}

const MAX_PRICE: Cents = 10_000_000; // 100 000 €

/**
 * Plus petit prix de vente (au centime) qui donne un bénéfice net ≥ cible.
 * Le bénéfice net croît avec le prix (pente positive tant que les taux
 * cumulés restent < 100 %), donc une recherche dichotomique est exacte
 * malgré les arrondis.
 */
export function priceForNetProfit(
  landedCost: Cents,
  sale: Omit<SaleInputs, "salePrice">,
  tax: TaxInputs,
  targetNet: Cents,
): Cents | null {
  const profitAt = (p: Cents) => computeProfit(landedCost, { ...sale, salePrice: p }, tax).netProfit;
  if (profitAt(MAX_PRICE) < targetNet) return null;
  let lo = 0;
  let hi = MAX_PRICE;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (profitAt(mid) >= targetNet) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

export function breakEvenPrice(
  landedCost: Cents,
  sale: Omit<SaleInputs, "salePrice">,
  tax: TaxInputs,
): Cents | null {
  return priceForNetProfit(landedCost, sale, tax, 0);
}

/** Prix minimal qui atteint une marge nette cible (en % du CA). */
export function priceForNetMargin(
  landedCost: Cents,
  sale: Omit<SaleInputs, "salePrice">,
  tax: TaxInputs,
  targetMarginBp: number,
): Cents | null {
  const marginAt = (p: Cents) => computeProfit(landedCost, { ...sale, salePrice: p }, tax);
  if (marginAt(MAX_PRICE).netMarginBp < targetMarginBp) return null;
  let lo = 1;
  let hi = MAX_PRICE;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const r = marginAt(mid);
    if (r.netProfit > 0 && r.netMarginBp >= targetMarginBp) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

/** Nombre de ventes nécessaires pour couvrir un montant fixe (investissement, dépenses). */
export function salesNeeded(fixedAmount: Cents, netProfitPerSale: Cents): number | null {
  if (fixedAmount <= 0) return 0;
  if (netProfitPerSale <= 0) return null;
  return Math.ceil(fixedAmount / netProfitPerSale);
}

/** Arrondit un prix au format psychologique « ,90 » supérieur ou égal (ex. 12,34 € → 12,90 €). */
export function roundUpToNinety(price: Cents): Cents {
  const euros = Math.floor(price / 100);
  const candidate = euros * 100 + 90;
  return candidate >= price ? candidate : candidate + 100;
}

export type PriceTier = "competitif" | "standard" | "superieur";

export interface PriceSuggestion {
  tier: PriceTier;
  price: Cents;
  profit: ProfitBreakdown;
  /** Explication en français, basée uniquement sur les données fournies. */
  rationale: string;
  basis: "marche" | "objectif";
}

export interface MarginTargets {
  competitifBp: number;
  standardBp: number;
  superieurBp: number;
}

export const DEFAULT_MARGIN_TARGETS: MarginTargets = {
  competitifBp: 1500,
  standardBp: 3000,
  superieurBp: 4500,
};

/** Percentile par interpolation linéaire sur des prix triés. */
export function percentile(sorted: Cents[], p: number): Cents {
  if (sorted.length === 0) throw new Error("Aucune donnée");
  if (sorted.length === 1) return sorted[0];
  const rank = (p / 100) * (sorted.length - 1);
  const low = Math.floor(rank);
  const high = Math.ceil(rank);
  return roundCents(sorted[low] + (sorted[high] - sorted[low]) * (rank - low));
}

/**
 * Propose trois prix.
 * - Avec au moins 3 prix de marché relevés : 25e percentile, médiane, 75e percentile,
 *   jamais en dessous du seuil de rentabilité.
 * - Sinon : prix atteignant les marges nettes cibles, signalés comme objectifs
 *   (pas une observation du marché).
 */
export function suggestPrices(
  landedCost: Cents,
  sale: Omit<SaleInputs, "salePrice">,
  tax: TaxInputs,
  marketPrices: Cents[],
  targets: MarginTargets = DEFAULT_MARGIN_TARGETS,
): PriceSuggestion[] {
  const breakEven = breakEvenPrice(landedCost, sale, tax);
  const profitAt = (p: Cents) => computeProfit(landedCost, { ...sale, salePrice: p }, tax);
  const clean = marketPrices.filter((p) => Number.isInteger(p) && p > 0).sort((a, b) => a - b);

  if (clean.length >= 3) {
    const tiers: [PriceTier, number, string][] = [
      ["competitif", 25, "25 % des annonces relevées sont à ce prix ou moins"],
      ["standard", 50, "prix médian des annonces relevées"],
      ["superieur", 75, "75 % des annonces relevées sont à ce prix ou moins"],
    ];
    return tiers.map(([tier, p, why]) => {
      const market = percentile(clean, p);
      const price = breakEven !== null ? Math.max(market, breakEven) : market;
      const raised = price > market;
      return {
        tier,
        price,
        profit: profitAt(price),
        basis: "marche" as const,
        rationale: raised
          ? `Le ${why} (${(market / 100).toFixed(2).replace(".", ",")} €) est sous votre seuil de rentabilité ; prix relevé au seuil. Basé sur ${clean.length} prix relevés.`
          : `${why[0].toUpperCase()}${why.slice(1)}. Basé sur ${clean.length} prix relevés.`,
      };
    });
  }

  const tiers: [PriceTier, number][] = [
    ["competitif", targets.competitifBp],
    ["standard", targets.standardBp],
    ["superieur", targets.superieurBp],
  ];
  return tiers.flatMap(([tier, bp]) => {
    const raw = priceForNetMargin(landedCost, sale, tax, bp);
    if (raw === null) return [];
    const price = roundUpToNinety(raw);
    return [
      {
        tier,
        price,
        profit: profitAt(price),
        basis: "objectif" as const,
        rationale: `Prix minimal pour une marge nette de ${(bp / 100).toLocaleString("fr-FR")} % du CA, arrondi à ,90. Objectif interne : aucun prix de marché relevé${clean.length > 0 ? ` (seulement ${clean.length}, il en faut 3)` : ""}.`,
      },
    ];
  });
}

export interface Scenario {
  salePrice: Cents;
  returnRateBp: number;
  profit: ProfitBreakdown;
}

export function scenarioGrid(
  landedCost: Cents,
  sale: Omit<SaleInputs, "salePrice" | "returnRateBp">,
  tax: TaxInputs,
  prices: Cents[],
  returnRatesBp: number[],
): Scenario[] {
  return prices.flatMap((salePrice) =>
    returnRatesBp.map((returnRateBp) => ({
      salePrice,
      returnRateBp,
      profit: computeProfit(landedCost, { ...sale, salePrice, returnRateBp }, tax),
    })),
  );
}
