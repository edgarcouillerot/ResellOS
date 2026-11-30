/**
 * Photo Studio : composition dans un décor permanent (DECOR_V1), entièrement dans le navigateur.
 * Les pixels du produit viennent de vos photos réelles, seulement redimensionnés : aucun détail
 * n'est inventé. Chaque visuel porte la mention « Illustration de référence ».
 */
import type { StudioFormat } from "@/lib/data/types";
import { cutout, type CutoutResult } from "./cutout";
import { FORMAT_SIZE, type ReferenceRole, type SlotKey } from "./slots";

type Ctx = CanvasRenderingContext2D;

/** Décor permanent : ne pas modifier sans changer de version, pour garder une boutique homogène. */
export const DECOR_V1 = {
  wallTop: "#F1EADF",
  wallBottom: "#E7DED0",
  tableTop: "#E4D9C8",
  tableBottom: "#D8CBB7",
  horizon: 0.62,
  light: "rgba(255, 251, 242, 0.65)",
  shadow: "rgba(74, 56, 36, 0.24)",
  ink: "#4A3F33",
  linen: "#F5F0E7",
} as const;

export interface CutImage {
  canvas: HTMLCanvasElement;
  result: Omit<CutoutResult, "pixels">;
}

export interface ComposeInput {
  slot: SlotKey;
  format: StudioFormat;
  refs: Partial<Record<ReferenceRole, CutImage[]>>;
  /** Caractéristiques confirmées uniquement. */
  features: string[];
  seed: number;
  /** Décor généré par IA (vide, sans objet). Absent : décor permanent dessiné. */
  background?: ImageBitmap | null;
}

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10_000) / 10_000;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

export async function loadBitmap(src: Blob | string): Promise<ImageBitmap> {
  const blob = typeof src === "string" ? await (await fetch(src)).blob() : src;
  return createImageBitmap(blob);
}

/** Détoure une photo (réduite à 1600 px max) et la recadre sur le produit. */
export function cutImage(bitmap: ImageBitmap, tolerance: number, feather: number): CutImage {
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const work = canvas(w, h);
  const ctx = work.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  const res = cutout(ctx.getImageData(0, 0, w, h), tolerance, feather);
  ctx.putImageData(new ImageData(res.pixels.data, w, h), 0, 0);
  const box = res.bbox ?? { x: 0, y: 0, w, h };
  const out = canvas(box.w, box.h);
  out.getContext("2d")!.drawImage(work, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
  return { canvas: out, result: { bbox: res.bbox, borderUniformity: res.borderUniformity, removedShare: res.removedShare } };
}

function drawDecor(ctx: Ctx, w: number, h: number, rand: () => number) {
  const hy = Math.round(h * DECOR_V1.horizon);
  const wall = ctx.createLinearGradient(0, 0, 0, hy);
  wall.addColorStop(0, DECOR_V1.wallTop);
  wall.addColorStop(1, DECOR_V1.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, hy);

  const table = ctx.createLinearGradient(0, hy, 0, h);
  table.addColorStop(0, DECOR_V1.tableTop);
  table.addColorStop(1, DECOR_V1.tableBottom);
  ctx.fillStyle = table;
  ctx.fillRect(0, hy, w, h - hy);

  // Arête douce de la table
  const edge = ctx.createLinearGradient(0, hy - 6, 0, hy + 10);
  edge.addColorStop(0, "rgba(0,0,0,0)");
  edge.addColorStop(0.5, "rgba(90,70,45,0.10)");
  edge.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, hy - 6, w, 16);

  // Lumière naturelle venant d'en haut à gauche
  const light = ctx.createRadialGradient(w * 0.12, h * 0.05, 0, w * 0.12, h * 0.05, Math.max(w, h) * 0.95);
  light.addColorStop(0, DECOR_V1.light);
  light.addColorStop(1, "rgba(255,251,242,0)");
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);

  // Vignettage léger
  const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
  vig.addColorStop(0, "rgba(60,45,30,0)");
  vig.addColorStop(1, "rgba(60,45,30,0.12)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Grain photo (uniquement sur le décor, dessiné avant le produit)
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * 9;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/** Forme floue dessinée hors champ et projetée par son ombre : fonctionne sur tous les navigateurs. */
function blurred(ctx: Ctx, w: number, color: string, blur: number, draw: (c: Ctx) => void) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = w * 3;
  ctx.translate(-w * 3, 0);
  ctx.fillStyle = "#000";
  draw(ctx);
  ctx.restore();
}

function drawLeafShadow(ctx: Ctx, w: number, h: number, rand: () => number) {
  const ox = w * (0.62 + rand() * 0.12);
  const oy = h * (0.08 + rand() * 0.08);
  blurred(ctx, w, "rgba(70,55,38,0.13)", w * 0.025, (c) => {
    c.beginPath();
    c.moveTo(ox, oy);
    c.quadraticCurveTo(ox + w * 0.2, oy + h * 0.15, ox + w * 0.18, oy + h * 0.42);
    c.lineWidth = w * 0.006;
    c.strokeStyle = "#000";
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const t = 0.15 + i * 0.13;
      const lx = ox + w * 0.2 * t * 1.4 + (i % 2 ? w * 0.05 : -w * 0.04);
      const ly = oy + h * 0.42 * t;
      c.beginPath();
      c.ellipse(lx, ly, w * 0.065, w * 0.024, (i % 2 ? 0.6 : -0.6) + rand() * 0.3, 0, Math.PI * 2);
      c.fill();
    }
  });
}

function drawLinen(ctx: Ctx, w: number, h: number, rand: () => number) {
  const hy = h * DECOR_V1.horizon;
  ctx.save();
  ctx.translate(w * 0.5, hy + (h - hy) * 0.55);
  ctx.rotate(-0.06 + rand() * 0.05);
  const lw = w * 0.95;
  const lh = (h - hy) * 0.75;
  ctx.shadowColor = "rgba(70,55,38,0.12)";
  ctx.shadowBlur = w * 0.02;
  ctx.shadowOffsetY = w * 0.006;
  ctx.fillStyle = DECOR_V1.linen;
  ctx.fillRect(-lw / 2, -lh / 2, lw, lh);
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(120,100,75,0.05)";
  ctx.lineWidth = 1;
  for (let x = -lw / 2; x < lw / 2; x += 4) {
    ctx.beginPath();
    ctx.moveTo(x, -lh / 2);
    ctx.lineTo(x, lh / 2);
    ctx.stroke();
  }
  for (let y = -lh / 2; y < lh / 2; y += 4) {
    ctx.beginPath();
    ctx.moveTo(-lw / 2, y);
    ctx.lineTo(lw / 2, y);
    ctx.stroke();
  }
  ctx.restore();
}

interface Placement {
  cx: number;
  baseY: number;
  maxW: number;
  maxH: number;
}

/** Pose le produit sur la table avec ombre de contact et ombre portée vers le bas à droite. */
function placeProduct(ctx: Ctx, img: HTMLCanvasElement, p: Placement) {
  const s = Math.min(p.maxW / img.width, p.maxH / img.height);
  const w = img.width * s;
  const h = img.height * s;
  const x = p.cx - w / 2;
  const y = p.baseY - h;

  const contact = ctx.createRadialGradient(p.cx + w * 0.04, p.baseY, 0, p.cx + w * 0.04, p.baseY, w * 0.6);
  contact.addColorStop(0, "rgba(60,44,28,0.30)");
  contact.addColorStop(1, "rgba(60,44,28,0)");
  ctx.save();
  ctx.translate(0, p.baseY);
  ctx.scale(1, 0.12);
  ctx.translate(0, -p.baseY);
  ctx.fillStyle = contact;
  ctx.fillRect(p.cx - w, p.baseY - w, w * 2, w * 2);
  ctx.restore();

  ctx.save();
  ctx.shadowColor = DECOR_V1.shadow;
  ctx.shadowBlur = Math.max(w, h) * 0.08;
  ctx.shadowOffsetX = Math.max(w, h) * 0.035;
  ctx.shadowOffsetY = Math.max(w, h) * 0.025;
  ctx.drawImage(img, x, y, w, h);
  ctx.restore();
  return { x, y, w, h };
}

function wrap(ctx: Ctx, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

/** Pose un décor externe en mode « cover », légèrement assombri sur les bords comme le décor permanent. */
function drawBackground(ctx: Ctx, w: number, h: number, bg: ImageBitmap) {
  const s = Math.max(w / bg.width, h / bg.height);
  const dw = bg.width * s;
  const dh = bg.height * s;
  ctx.drawImage(bg, (w - dw) / 2, (h - dh) / 2, dw, dh);
  const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
  vig.addColorStop(0, "rgba(60,45,30,0)");
  vig.addColorStop(1, "rgba(60,45,30,0.10)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawLabel(ctx: Ctx, w: number, h: number, generated = false) {
  const size = Math.round(Math.max(w, h) * 0.012);
  ctx.save();
  ctx.font = `500 ${size}px -apple-system, "Segoe UI", Roboto, sans-serif`;
  const text = generated ? "Illustration de référence · décor généré par IA" : "Illustration de référence · décor recomposé";
  const tw = ctx.measureText(text).width;
  const pad = size * 0.7;
  const x = w * 0.03;
  const y = h - w * 0.03 - size - pad;
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.beginPath();
  ctx.roundRect(x, y, tw + pad * 2, size + pad * 1.2, size * 0.5);
  ctx.fill();
  ctx.fillStyle = "rgba(60,50,40,0.85)";
  ctx.textBaseline = "top";
  ctx.fillText(text, x + pad, y + pad * 0.6);
  ctx.restore();
}

function first(refs: ComposeInput["refs"], role: ReferenceRole) {
  return refs[role]?.[0];
}

/** Produit le visuel demandé. Lève une erreur si une photo nécessaire manque. */
export async function compose(input: ComposeInput): Promise<Blob> {
  const { w, h } = FORMAT_SIZE[input.format];
  const c = canvas(w, h);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const rand = rng(input.seed);
  const jitter = () => (rand() - 0.5) * 0.03;
  const hy = h * DECOR_V1.horizon;
  const main = first(input.refs, "principale");

  const ai = input.background ?? null;
  if (ai) drawBackground(ctx, w, h, ai);
  else drawDecor(ctx, w, h, rand);

  const need = (role: ReferenceRole) => {
    const img = first(input.refs, role);
    if (!img) throw new Error(`Photo « ${role} » manquante pour ce visuel`);
    return img.canvas;
  };

  switch (input.slot) {
    case "presentation":
      placeProduct(ctx, need("principale"), { cx: w * (0.5 + jitter()), baseY: hy + (h - hy) * 0.55, maxW: w * 0.62, maxH: h * 0.6 });
      break;
    case "situation":
      if (!ai) {
        drawLeafShadow(ctx, w, h, rand);
        drawLinen(ctx, w, h, rand);
      }
      placeProduct(ctx, need("principale"), { cx: w * (0.46 + jitter()), baseY: hy + (h - hy) * 0.6, maxW: w * 0.58, maxH: h * 0.5 });
      break;
    case "details": {
      const detail = first(input.refs, "detail");
      if (detail) {
        placeProduct(ctx, detail.canvas, { cx: w * 0.5, baseY: h * 0.9, maxW: w * 0.9, maxH: h * 0.8 });
      } else {
        // Vue rapprochée du centre de la photo principale, présentée dans un cadre :
        // simple agrandissement, aucun détail ajouté.
        const src = need("principale");
        const side = Math.min(src.width, src.height) * 0.55;
        const fw = w * 0.78;
        const fh = h * 0.62;
        const fx = (w - fw) / 2;
        const fy = h * 0.14;
        ctx.save();
        ctx.shadowColor = DECOR_V1.shadow;
        ctx.shadowBlur = w * 0.04;
        ctx.shadowOffsetX = w * 0.015;
        ctx.shadowOffsetY = w * 0.012;
        ctx.fillStyle = DECOR_V1.linen;
        ctx.beginPath();
        ctx.roundRect(fx, fy, fw, fh, w * 0.03);
        ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(fx, fy, fw, fh, w * 0.03);
        ctx.clip();
        const s = Math.max(fw / side, fh / side);
        const cx = src.width / 2;
        const cy = src.height / 2;
        ctx.drawImage(src, cx - fw / s / 2, cy - fh / s / 2, fw / s, fh / s, fx, fy, fw, fh);
        ctx.restore();
      }
      break;
    }
    case "fonctionnalites": {
      const box = placeProduct(ctx, need("principale"), { cx: w * 0.34, baseY: hy + (h - hy) * 0.55, maxW: w * 0.5, maxH: h * 0.55 });
      const size = Math.round(w * 0.026);
      ctx.font = `500 ${size}px -apple-system, "Segoe UI", Roboto, sans-serif`;
      ctx.fillStyle = DECOR_V1.ink;
      ctx.strokeStyle = "rgba(74,63,51,0.45)";
      ctx.lineWidth = Math.max(1.5, w * 0.0015);
      const items = input.features.slice(0, 4);
      const top = h * 0.14;
      const step = (h * 0.62) / Math.max(items.length, 1);
      items.forEach((f, i) => {
        const y = top + i * step;
        const tx = w * 0.64;
        ctx.beginPath();
        ctx.moveTo(box.x + box.w * 0.85, box.y + box.h * (0.2 + i * 0.2));
        ctx.lineTo(tx - w * 0.02, y + size * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx - w * 0.02, y + size * 0.6, w * 0.005, 0, Math.PI * 2);
        ctx.fill();
        ctx.textBaseline = "top";
        wrap(ctx, f, w * 0.32).forEach((line, j) => ctx.fillText(line, tx, y + j * size * 1.3));
      });
      break;
    }
    case "autre_angle":
      placeProduct(ctx, need("angle"), { cx: w * (0.5 + jitter()), baseY: hy + (h - hy) * 0.55, maxW: w * 0.62, maxH: h * 0.6 });
      break;
    case "accessoires": {
      const acc = input.refs.accessoire ?? [];
      if (!acc.length) throw new Error("Photo « accessoire » manquante pour ce visuel");
      placeProduct(ctx, need("principale"), { cx: w * 0.34, baseY: hy + (h - hy) * 0.5, maxW: w * 0.46, maxH: h * 0.52 });
      acc.slice(0, 3).forEach((a, i) => {
        placeProduct(ctx, a.canvas, { cx: w * (0.66 + (i % 2) * 0.14), baseY: hy + (h - hy) * (0.6 + i * 0.12), maxW: w * 0.22, maxH: h * 0.24 });
      });
      break;
    }
    case "emballage":
      placeProduct(ctx, need("emballage"), { cx: w * 0.42, baseY: hy + (h - hy) * 0.5, maxW: w * 0.6, maxH: h * 0.55 });
      if (main) placeProduct(ctx, main.canvas, { cx: w * 0.72, baseY: hy + (h - hy) * 0.75, maxW: w * 0.3, maxH: h * 0.3 });
      break;
    case "vertical":
      if (!ai) drawLeafShadow(ctx, w, h, rand);
      placeProduct(ctx, need("principale"), { cx: w * (0.5 + jitter()), baseY: hy + (h - hy) * 0.5, maxW: w * 0.66, maxH: h * 0.42 });
      break;
  }

  drawLabel(ctx, w, h, !!ai);
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error("Export de l'image impossible"))), "image/jpeg", 0.9),
  );
}
