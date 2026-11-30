"use client";

import { DATA_BACKEND } from "@/lib/supabase/env";
import type { DecorStyle } from "./decor";
import type { ExtractedProduct } from "./extract";

async function call<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(path, init);
  const body = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(body.error ?? `Erreur ${res.status}`);
  return body;
}

/** Lit une capture d'écran de fiche produit. En mode test, renvoie une lecture fictive signalée comme telle. */
export async function readCapture(file: Blob): Promise<ExtractedProduct> {
  if (DATA_BACKEND === "memoire") {
    return {
      name: "Produit de démonstration (mode test)",
      price: 3.49,
      currency: "EUR",
      original_price: 7.99,
      sold: "1 000+ vendus",
      rating: "4,6 (120 avis)",
      shipping: "Livraison gratuite",
      platform: "Démo",
      characteristics: [{ label: "Matière", value: "Polyester" }],
      description: "Lecture fictive : aucune IA n'est appelée en mode test.",
    };
  }
  const form = new FormData();
  form.append("image", file);
  return (await call<{ product: ExtractedProduct }>("/api/ia/fiche", { method: "POST", body: form })).product;
}

/** Génère un décor vide. En mode test, dessine un dégradé local à la place. */
export async function generateDecor(style: DecorStyle, seed: number): Promise<Blob> {
  if (DATA_BACKEND === "memoire") {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, 1024);
    g.addColorStop(0, "#efe6d8");
    g.addColorStop(0.5, "#e3d6c3");
    g.addColorStop(1, "#cdbba0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
    return new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9));
  }
  const { image } = await call<{ image: string }>("/api/ia/decor", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ style, seed }),
  });
  return (await fetch(image)).blob();
}
