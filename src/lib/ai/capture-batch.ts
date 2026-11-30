import type { ResearchBatch } from "@/lib/data/types";
import type { ExtractedProduct } from "./extract";

export interface CaptureForm {
  name: string;
  url: string;
  platform: string;
  category: string;
  unitPriceCents: number | null;
  testQuantity: number;
  shippingCents: number;
  shippingKnown: boolean;
  notes: string;
}

/**
 * Transforme une capture lue par l'IA, relue par l'utilisateur, en lot d'import d'une fiche.
 * Le prix est « consulté » (lu sur la page par l'utilisateur), les caractéristiques restent « non vérifiées ».
 */
export function captureToBatch(form: CaptureForm, read: ExtractedProduct, now = new Date()): ResearchBatch {
  const at = now.toISOString();
  const stamp = at.replace(/\D/g, "").slice(0, 14);
  const url = /^https?:\/\//i.test(form.url.trim()) ? form.url.trim() : null;
  const platform = form.platform.trim() || read.platform || "Site marchand";
  const facts = [read.sold && `Ventes affichées : ${read.sold}`, read.rating && `Avis affichés : ${read.rating}`, read.shipping && `Livraison affichée : ${read.shipping}`]
    .filter(Boolean)
    .join(" · ");

  return {
    run: {
      ref: `capture-${stamp}`,
      title: `Import par capture : ${form.name.trim().slice(0, 150)}`,
      trigger: "manuel",
      status: "termine",
      started_at: at,
      finished_at: at,
      scope: `Capture d'écran d'une fiche ${platform}, lue par l'IA puis relue par un associé.`,
      summary: facts || null,
      sources_checked: url ? [{ url, label: platform, result: "partiel", note: "Capture fournie par un associé, lue par l'IA." }] : [],
      limitations: [
        "Données lues par l'IA sur une capture : les caractéristiques sont annoncées par le vendeur, non vérifiées.",
        "Aucun prix concurrent relevé automatiquement.",
      ],
    },
    items: [
      {
        ref: `capture-${stamp}`,
        name: form.name.trim().slice(0, 200),
        category: form.category.trim() || null,
        verdict: "a_tester",
        supplier_name: platform,
        supplier_url: url,
        reference_image_url: null,
        reference_image_note: "Capture importée : ajoutez vos propres photos dans le Photo Studio.",
        unit_price_min_cents: form.unitPriceCents,
        unit_price_max_cents: form.unitPriceCents,
        price_status: "consulte",
        price_observed_at: at,
        moq: null,
        test_quantity: Math.max(1, Math.round(form.testQuantity)),
        inbound_shipping_cents: form.shippingCents,
        shipping_status: form.shippingKnown ? "consulte" : "estime",
        customs_duty_cents: 0,
        description: read.description,
        characteristics: read.characteristics.map((c) => ({ ...c, status: "non_verifie" as const })),
        availability: facts || null,
        competition: [],
        analysis: {},
        risks: [
          "Fiche créée depuis une capture : vérifiez le prix au panier (taxes et frais de port compris) avant d'acheter.",
          "Photos du vendeur non réutilisables dans une annonce : photographiez l'article reçu.",
        ],
        sources: url ? [{ label: platform, url, kind: "fournisseur", observed_at: at, status: "partiel" }] : [],
        pricing: {},
        listing: {
          title: form.name.trim().slice(0, 100),
          description: "",
          features: [],
          keywords: [],
          dimensions: "[à mesurer à réception]",
          included: [],
        },
        notes: form.notes.trim() || null,
      },
    ],
  };
}
