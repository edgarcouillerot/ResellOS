import type { StudioFormat } from "@/lib/data/types";

/** Rôle d'une photo de référence téléversée. */
export type ReferenceRole = "principale" | "angle" | "detail" | "accessoire" | "emballage";

export const REFERENCE_ROLES: { key: ReferenceRole; label: string }[] = [
  { key: "principale", label: "Vue principale" },
  { key: "angle", label: "Autre angle" },
  { key: "detail", label: "Gros plan" },
  { key: "accessoire", label: "Accessoire" },
  { key: "emballage", label: "Emballage" },
];

export type SlotKey =
  | "presentation"
  | "situation"
  | "details"
  | "fonctionnalites"
  | "autre_angle"
  | "accessoires"
  | "emballage"
  | "vertical";

export interface SlotDef {
  key: SlotKey;
  label: string;
  format: StudioFormat;
  /** Rôles de photos nécessaires (au moins une photo de chaque). */
  needs: ReferenceRole[];
  hint: string;
}

export const SLOTS: SlotDef[] = [
  { key: "presentation", label: "1. Présentation", format: "1:1", needs: ["principale"], hint: "Produit seul, centré." },
  { key: "situation", label: "2. Mise en situation", format: "4:5", needs: ["principale"], hint: "Lin et ombre de feuillage." },
  { key: "details", label: "3. Détails", format: "4:5", needs: ["principale"], hint: "Gros plan (photo « Gros plan » si fournie)." },
  {
    key: "fonctionnalites",
    label: "4. Fonctionnalités",
    format: "4:5",
    needs: ["principale"],
    hint: "Légendes tirées des seules caractéristiques confirmées.",
  },
  { key: "autre_angle", label: "5. Autre angle", format: "1:1", needs: ["angle"], hint: "Nécessite une photo « Autre angle »." },
  { key: "accessoires", label: "6. Contenu du colis", format: "1:1", needs: ["principale", "accessoire"], hint: "Nécessite une photo « Accessoire »." },
  { key: "emballage", label: "7. Emballage", format: "4:5", needs: ["emballage"], hint: "Nécessite une photo « Emballage »." },
  { key: "vertical", label: "8. Vertical", format: "9:16", needs: ["principale"], hint: "Format story, beaucoup d'air." },
];

export const FORMAT_SIZE: Record<StudioFormat, { w: number; h: number }> = {
  "1:1": { w: 1440, h: 1440 },
  "4:5": { w: 1440, h: 1800 },
  "9:16": { w: 1080, h: 1920 },
};

export function missingRoles(slot: SlotDef, available: Set<string>): ReferenceRole[] {
  return slot.needs.filter((r) => !available.has(r));
}
