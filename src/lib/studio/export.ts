import { strToU8, zipSync } from "fflate";
import type { PriceSuggestion, UnitCost } from "@/lib/pricing/engine";
import type { RadarItem } from "@/lib/data/types";
import { formatBp, formatCents } from "@/lib/money";

const DATE = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "date inconnue");
const TIER = { competitif: "Compétitif", standard: "Recommandé (standard)", superieur: "Marge supérieure" };

export const PLACEHOLDER = /\[à [^\]]+\]/i;

/** Texte de l'annonce, prêt à coller. */
export function listingText(item: RadarItem, price: number | null): string {
  const l = item.listing;
  const parts = [l.title || item.name, "", l.description || ""];
  if (l.features?.length) parts.push("", ...l.features.map((f) => `• ${f}`));
  if (l.dimensions) parts.push("", `Dimensions : ${l.dimensions}`);
  if (l.included?.length) parts.push("", `Inclus : ${l.included.join(", ")}`);
  if (l.keywords?.length) parts.push("", l.keywords.map((k) => `#${k.replace(/\s+/g, "")}`).join(" "));
  if (price !== null) parts.push("", `Prix : ${formatCents(price)}`);
  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** Dossier produit complet en Markdown : chiffres, statuts et sources. */
export function productSheet(
  item: RadarItem,
  pricing: { cost: UnitCost; suggestions: PriceSuggestion[] } | null,
  price: number | null,
): string {
  const lines: string[] = [`# ${item.name}`, ""];
  lines.push(`Référence radar : ${item.ref}  `, `Avis de l'agent : ${item.verdict}  `, `Décision : ${item.decision}`, "");
  lines.push("## Fournisseur", "");
  lines.push(`- ${item.supplier_name ?? "Non identifié"}${item.supplier_url ? ` — ${item.supplier_url}` : ""}`);
  if (item.unit_price_min_cents !== null) {
    const range =
      item.unit_price_max_cents && item.unit_price_max_cents !== item.unit_price_min_cents
        ? `${formatCents(item.unit_price_min_cents)} – ${formatCents(item.unit_price_max_cents)}`
        : formatCents(item.unit_price_min_cents);
    lines.push(`- Prix unitaire : ${range} (${item.price_status === "consulte" ? "consulté" : "estimé"} le ${DATE(item.price_observed_at)})`);
  } else lines.push("- Prix unitaire : non vérifié");
  if (item.moq) lines.push(`- Minimum de commande : ${item.moq}`);
  lines.push(`- Quantité de test retenue : ${item.test_quantity}`);
  lines.push(`- Port entrant : ${formatCents(item.inbound_shipping_cents)} (${item.shipping_status})`);
  lines.push(`- Droits et frais de douane : ${formatCents(item.customs_duty_cents)} pour le colis (estimé)`);
  if (item.availability) lines.push(`- Disponibilité : ${item.availability}`);
  lines.push("");

  if (pricing) {
    lines.push("## Prix et rentabilité (par unité)", "");
    lines.push(`- Coût de revient : ${formatCents(pricing.cost.landedCost)}`);
    for (const s of pricing.suggestions) {
      lines.push(
        `- ${TIER[s.tier]} : ${formatCents(s.price)} → CA HT ${formatCents(s.profit.revenue)}, marge brute ${formatCents(s.profit.grossMargin)}, bénéfice net ${formatCents(s.profit.netProfit)} (${formatBp(s.profit.netMarginBp)})`,
      );
    }
    if (price !== null) lines.push(`- Prix retenu : ${formatCents(price)}${item.pricing.manual_price_cents ? " (saisi à la main)" : ""}`);
    if (item.pricing.rationale) lines.push("", `Pourquoi ce prix : ${item.pricing.rationale}`);
    lines.push("");
  }

  if (item.characteristics.length) {
    lines.push("## Caractéristiques", "");
    for (const c of item.characteristics) lines.push(`- ${c.label} : ${c.value} (${c.status === "confirme" ? "confirmé" : "non vérifié"})`);
    lines.push("");
  }
  if (item.competition.length) {
    lines.push("## Concurrence relevée", "");
    for (const c of item.competition) {
      lines.push(
        `- ${c.label} : ${formatCents(c.price_cents)} ${c.condition}, relevé le ${DATE(c.observed_at)}${c.comparable ? "" : " (produit non équivalent)"}${c.url ? ` — ${c.url}` : ""}`,
      );
    }
    lines.push("");
  }
  const a = item.analysis;
  if (a.potential || a.demand || a.positioning || a.seasonality) {
    lines.push("## Analyse", "");
    if (a.potential) lines.push(`- Potentiel : ${a.potential}`);
    if (a.demand) lines.push(`- Demande : ${a.demand}`);
    if (a.positioning) lines.push(`- Positionnement : ${a.positioning}`);
    if (a.seasonality) lines.push(`- Saisonnalité : ${a.seasonality}`);
    lines.push("");
  }
  if (item.risks.length) {
    lines.push("## Risques", "", ...item.risks.map((r) => `- ${r}`), "");
  }
  lines.push("## Annonce", "", "```", listingText(item, price), "```", "");
  if (item.sources.length) {
    lines.push("## Sources", "");
    for (const s of item.sources) lines.push(`- ${s.label} (${s.kind}, ${s.status}, ${DATE(s.observed_at)}) : ${s.url}`);
    lines.push("");
  }
  lines.push("_Les visuels du dossier sont des illustrations de référence composées à partir de photos réelles._");
  return lines.join("\n");
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function zipFolder(name: string, files: { path: string; content: string | Blob }[]): Promise<Blob> {
  const entries: Record<string, Uint8Array> = {};
  for (const f of files) {
    entries[`${name}/${f.path}`] =
      typeof f.content === "string" ? strToU8(f.content) : new Uint8Array(await f.content.arrayBuffer());
  }
  const zipped = zipSync(entries, { level: 0 });
  return new Blob([zipped as BlobPart], { type: "application/zip" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
