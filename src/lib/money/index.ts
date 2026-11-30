/**
 * Montants en centimes (entiers). Aucune arithmétique en euros flottants
 * n'est faite dans l'application : on convertit à l'entrée et à l'affichage.
 */
export type Cents = number;

/** Arrondi au centime, demi vers le haut (convention commerciale française). */
export function roundCents(value: number): Cents {
  // Corrige les erreurs binaires du type 1.005 * 100 = 100.49999...
  const corrected = Math.round(value * 1e6) / 1e6;
  return Math.sign(corrected) * Math.floor(Math.abs(corrected) + 0.5);
}

/** Applique un taux exprimé en points de base (1 % = 100 bp). */
export function applyRateBp(amount: Cents, rateBp: number): Cents {
  return roundCents((amount * rateBp) / 10_000);
}

export function eurosToCents(input: string | number): Cents {
  if (typeof input === "number") return roundCents(input * 100);
  const normalized = input.replace(/\s| |€/g, "").replace(",", ".");
  if (normalized === "") return 0;
  if (!/^-?\d+(\.\d{0,2})?$/.test(normalized)) {
    throw new Error(`Montant invalide : « ${input} »`);
  }
  const [intPart, decPart = ""] = normalized.split(".");
  const sign = intPart.startsWith("-") ? -1 : 1;
  const whole = Math.abs(parseInt(intPart, 10));
  const dec = parseInt(decPart.padEnd(2, "0"), 10);
  return sign * (whole * 100 + dec);
}

const formatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

export function formatCents(amount: Cents): string {
  return formatter.format(amount / 100);
}

export function centsToInput(amount: Cents): string {
  return (amount / 100).toFixed(2).replace(".", ",");
}

/** Pourcentage lisible à partir de points de base : 1230 → « 12,3 % ». */
export function formatBp(rateBp: number): string {
  return `${(rateBp / 100).toLocaleString("fr-FR", { maximumFractionDigits: 2 })}\u00a0%`;
}
