import { z } from "zod";

/** Ce que l'IA a lu sur une capture d'écran de fiche produit. Rien n'est vérifié. */
export const extractedSchema = z.object({
  name: z.string().trim().min(1).max(200),
  price: z.number().nonnegative().nullable(),
  currency: z.string().trim().max(8).nullable(),
  original_price: z.number().nonnegative().nullable(),
  sold: z.string().trim().max(80).nullable(),
  rating: z.string().trim().max(80).nullable(),
  shipping: z.string().trim().max(200).nullable(),
  platform: z.string().trim().max(60).nullable(),
  characteristics: z
    .array(z.object({ label: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(200) }))
    .max(15),
  description: z.string().trim().max(2000).nullable(),
});
export type ExtractedProduct = z.infer<typeof extractedSchema>;

export const EXTRACT_JSON_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    price: { type: ["number", "null"] },
    currency: { type: ["string", "null"] },
    original_price: { type: ["number", "null"] },
    sold: { type: ["string", "null"] },
    rating: { type: ["string", "null"] },
    shipping: { type: ["string", "null"] },
    platform: { type: ["string", "null"] },
    characteristics: {
      type: "array",
      items: { type: "object", properties: { label: { type: "string" }, value: { type: "string" } }, required: ["label", "value"] },
    },
    description: { type: ["string", "null"] },
  },
  required: ["name", "price", "currency", "original_price", "sold", "rating", "shipping", "platform", "characteristics", "description"],
} as const;

export const EXTRACT_PROMPT = `Tu lis une capture d'écran d'une fiche produit d'un site marchand (Temu, SHEIN, AliExpress, Alibaba ou autre).
Recopie uniquement ce qui est écrit et lisible sur l'image. N'invente rien, ne devine rien, ne complète rien.
- name : le titre du produit tel qu'affiché, traduit en français s'il est dans une autre langue.
- price : le prix de vente actuel affiché, en nombre (ex. 4.99). null si absent ou illisible.
- currency : la devise affichée (EUR, USD…). null si absente.
- original_price : le prix barré s'il existe, sinon null.
- sold : le nombre de ventes tel qu'affiché (ex. « 10K+ vendus »), sinon null.
- rating : la note et le nombre d'avis tels qu'affichés, sinon null.
- shipping : le texte sur la livraison (prix, délai), sinon null.
- platform : le nom du site si on le reconnaît sur la capture, sinon null.
- characteristics : seulement les caractéristiques écrites (matière, dimensions, couleur…), en français, 15 au maximum.
- description : un résumé factuel en français de ce qui est écrit, 3 phrases au maximum, sinon null.
Réponds uniquement avec le JSON demandé.`;

/** Extrait un objet JSON d'une réponse de modèle (objet direct, ou texte contenant un objet). */
export function parseModelJson(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "response" in raw) return parseModelJson((raw as { response: unknown }).response);
  if (raw && typeof raw === "object") return raw;
  if (typeof raw !== "string") return null;
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
}

/** Convertit un prix lu en centimes d'euro. Les autres devises ne sont pas converties : on le signale. */
export function priceToCents(price: number | null, currency: string | null): { cents: number | null; warning: string | null } {
  if (price === null) return { cents: null, warning: "Prix non lu sur la capture" };
  const cur = (currency ?? "").toUpperCase();
  if (cur && !["EUR", "€"].includes(cur)) {
    return { cents: Math.round(price * 100), warning: `Prix affiché en ${cur} : convertissez-le en euros avant d'enregistrer` };
  }
  return { cents: Math.round(price * 100), warning: cur ? null : "Devise non lue : vérifiez qu'il s'agit bien d'euros" };
}
