import { z } from "zod";
import { eurosToCents } from "@/lib/money";

/** Champ « euros » saisi en texte, converti en centimes. */
function tryCents(v: string): number | null {
  try {
    return eurosToCents(v);
  } catch {
    return null;
  }
}

export const eurosField = (opts: { required?: boolean; min?: number } = {}) =>
  z
    .string()
    .trim()
    .superRefine((v, ctx) => {
      if (v === "") {
        if (opts.required) ctx.addIssue({ code: "custom", message: "Montant requis" });
        return;
      }
      const cents = tryCents(v);
      if (cents === null) ctx.addIssue({ code: "custom", message: "Montant invalide (ex. 12,90)" });
      else if (cents < (opts.min ?? 0)) ctx.addIssue({ code: "custom", message: "Montant trop faible" });
    });

export const percentField = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{1,3}([.,]\d{1,2})?$/.test(v), "Pourcentage invalide (ex. 12,3)")
  .refine((v) => v === "" || parseFloat(v.replace(",", ".")) <= 100, "100 % maximum");

export function percentToBp(v: string): number {
  if (v.trim() === "") return 0;
  return Math.round(parseFloat(v.replace(",", ".")) * 100);
}

export function bpToPercentInput(bp: number): string {
  return (bp / 100).toString().replace(".", ",");
}

const optionalText = (max: number) => z.string().trim().max(max, `${max} caractères maximum`);
const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Adresse web invalide (https://…)");

export const productFormSchema = z.object({
  title: z.string().trim().min(1, "Titre requis").max(160, "160 caractères maximum"),
  category: optionalText(80),
  brand: optionalText(80),
  status: z.enum(["idee", "a_tester", "commande", "en_stock", "en_vente", "vendu", "archive"]),
  description: optionalText(10000),
  dimensions: optionalText(200),
  weight_g: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{1,6}$/.test(v), "Poids en grammes, nombre entier"),
  included_accessories: optionalText(2000),
  verified_features: optionalText(4000),
  target_channel_id: z.string(),
  notes: optionalText(5000),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

export const offerFormSchema = z.object({
  supplier_id: z.string(),
  url: optionalUrl,
  unit_price: eurosField({ required: true }),
  quantity: z
    .string()
    .trim()
    .refine((v) => /^\d{1,5}$/.test(v) && parseInt(v, 10) >= 1, "Quantité entière ≥ 1"),
  inbound_shipping: eurosField(),
  customs_duty: eurosField(),
  other_costs: eurosField(),
  notes: optionalText(2000),
});
export type OfferFormValues = z.infer<typeof offerFormSchema>;

export const supplierFormSchema = z.object({
  name: z.string().trim().min(1, "Nom requis").max(120),
  website: optionalUrl,
  country: optionalText(60),
  delivery_days_min: z.string().trim().refine((v) => v === "" || /^\d{1,3}$/.test(v), "Nombre de jours"),
  delivery_days_max: z.string().trim().refine((v) => v === "" || /^\d{1,3}$/.test(v), "Nombre de jours"),
  min_order_qty: z.string().trim().refine((v) => v === "" || /^\d{1,6}$/.test(v), "Quantité entière"),
  ships_to_customer: z.boolean(),
  integration: z.enum(["aucune", "api", "csv"]),
  reliability: z.string(),
  return_policy: optionalText(2000),
  notes: optionalText(5000),
});
export type SupplierFormValues = z.infer<typeof supplierFormSchema>;

export const expenseFormSchema = z.object({
  spent_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date requise"),
  amount: eurosField({ required: true, min: 1 }),
  category: z.enum([
    "achat_marchandise",
    "echantillon",
    "port",
    "douane",
    "emballage",
    "frais_plateforme",
    "materiel",
    "logiciel",
    "autre",
  ]),
  description: z.string().trim().min(1, "Description requise").max(300),
  paid_by: z.string().min(1, "Choisissez l'associé qui a payé"),
  product_id: z.string(),
});
export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

/** Liste saisie une ligne par élément → tableau propre. */
export function linesToArray(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

/** Prix de marché saisis séparés par espaces, virgules décimales acceptées : « 12,50 15 18,90 ». */
export function parseMarketPrices(text: string): { cents: number[]; invalid: string[] } {
  const tokens = text.split(/[\s;]+/).map((t) => t.trim()).filter(Boolean);
  const cents: number[] = [];
  const invalid: string[] = [];
  for (const t of tokens) {
    try {
      const c = eurosToCents(t);
      if (c > 0) cents.push(c);
      else invalid.push(t);
    } catch {
      invalid.push(t);
    }
  }
  return { cents, invalid };
}
