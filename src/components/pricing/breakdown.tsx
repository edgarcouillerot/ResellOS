import type { ProfitBreakdown } from "@/lib/pricing/engine";
import { formatBp, formatCents } from "@/lib/money";
import { cn } from "@/lib/cn";

function Row({ label, value, strong, hint, negative, signed }: { label: string; value: number; strong?: boolean; hint?: string; negative?: boolean; signed?: boolean }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3 py-1.5", strong && "border-t border-border pt-2.5")}>
      <dt className={cn("text-sm", strong ? "font-semibold text-text" : "text-muted")}>
        {label}
        {hint ? <span className="ml-1 text-xs text-faint">{hint}</span> : null}
      </dt>
      <dd
        className={cn(
          "tabular text-sm",
          strong && "font-semibold",
          (signed || strong) && value < 0 && "text-negative",
          signed && value > 0 && "text-positive",
        )}
      >
        {negative && value > 0 ? `− ${formatCents(value)}` : formatCents(value)}
      </dd>
    </div>
  );
}

/** Décomposition stricte : CA → marge brute → bénéfice net. */
export function ProfitBreakdownTable({ p }: { p: ProfitBreakdown }) {
  return (
    <dl aria-label="Décomposition de la rentabilité">
      <Row label="Prix de vente" value={p.salePrice} />
      {p.vatCollected > 0 ? <Row label="TVA collectée" value={p.vatCollected} negative /> : null}
      <Row label="Chiffre d'affaires" hint="HT" value={p.revenue} strong />
      <Row label="Coût de revient" value={p.landedCost} negative />
      <Row label="Marge brute" value={p.grossMargin} strong />
      <Row label="Frais de plateforme" value={p.platformFees} negative />
      <Row label="Emballage" value={p.packaging} negative />
      {p.outboundShipping > 0 ? <Row label="Expédition à notre charge" value={p.outboundShipping} negative /> : null}
      <Row label="Provision retours" value={p.returnProvision} negative />
      <Row label="Cotisations sociales" value={p.socialContributions} negative />
      <Row label="Bénéfice net" value={p.netProfit} strong signed />
      <div className="flex justify-between pt-1 text-xs text-faint">
        <span>Marge nette</span>
        <span className="tabular">{formatBp(p.netMarginBp)} du CA</span>
      </div>
    </dl>
  );
}
