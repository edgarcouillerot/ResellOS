import type { PriceSuggestion } from "@/lib/pricing/engine";
import { formatBp, formatCents } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const LABEL = { competitif: "Compétitif", standard: "Standard", superieur: "Marge supérieure" };

export function PriceSuggestions({
  suggestions,
  onApply,
  currentPrice,
}: {
  suggestions: PriceSuggestion[];
  onApply?: (price: number) => void;
  currentPrice?: number | null;
}) {
  if (suggestions.length === 0) {
    return <p className="text-sm text-muted">Aucun prix ne permet d&apos;atteindre les marges cibles avec ces frais.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-2 sm:grid-cols-3">
        {suggestions.map((s) => {
          const active = currentPrice === s.price;
          return (
            <button
              key={s.tier}
              type="button"
              disabled={!onApply}
              onClick={() => onApply?.(s.price)}
              className={cn(
                "rounded-lg border p-3 text-left transition-[border-color,transform] duration-150 ease-out enabled:active:scale-[0.98]",
                active ? "border-accent bg-accent-soft" : "border-border enabled:hover:border-border-strong",
              )}
              aria-pressed={active}
            >
              <p className="text-xs text-muted">{LABEL[s.tier]}</p>
              <p className="tabular mt-0.5 text-lg font-semibold">{formatCents(s.price)}</p>
              <p className={cn("tabular whitespace-nowrap text-xs", s.profit.netProfit >= 0 ? "text-positive" : "text-negative")}>
                {formatCents(s.profit.netProfit)} net · {formatBp(s.profit.netMarginBp)}
              </p>
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Badge tone={suggestions[0].basis === "marche" ? "positive" : "warning"}>
          {suggestions[0].basis === "marche" ? "Basé sur vos relevés de marché" : "Estimation : objectifs internes"}
        </Badge>
      </div>
      <ul className="flex flex-col gap-1 text-xs text-muted">
        {suggestions.map((s) => (
          <li key={s.tier}>
            <span className="font-medium text-text">{LABEL[s.tier]} :</span> {s.rationale}
          </li>
        ))}
      </ul>
    </div>
  );
}
