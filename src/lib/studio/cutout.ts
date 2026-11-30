/**
 * Détourage simple et prudent : on retire le fond uni qui touche les bords de la photo
 * (remplissage par diffusion depuis le contour). Les pixels du produit ne sont jamais modifiés,
 * seule leur opacité l'est sur une bande de quelques pixels (adoucissement du bord).
 *
 * Fonctionne sur un objet { data, width, height } pour être testable hors navigateur.
 */
export interface Pixels {
  data: Uint8ClampedArray<ArrayBuffer>;
  width: number;
  height: number;
}

export interface CutoutResult {
  pixels: Pixels;
  /** Boîte englobante du produit (pixels opaques), null si rien n'a été gardé. */
  bbox: { x: number; y: number; w: number; h: number } | null;
  /** Part des pixels du contour proches de la couleur de fond : < 0,6 = fond non uni. */
  borderUniformity: number;
  /** Part de l'image retirée comme fond. */
  removedShare: number;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
}

function dist(d: Uint8ClampedArray, i: number, r: number, g: number, b: number) {
  const dr = d[i] - r;
  const dg = d[i + 1] - g;
  const db = d[i + 2] - b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * @param tolerance distance de couleur maximale (0-255) entre un pixel et le fond estimé
 * @param feather largeur en pixels de l'adoucissement du bord
 */
export function cutout(src: Pixels, tolerance = 36, feather = 2): CutoutResult {
  const { width: w, height: h } = src;
  const d = new Uint8ClampedArray(src.data);
  const n = w * h;

  // Couleur de fond = médiane des pixels du contour
  const border: number[] = [];
  for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);
  const r = median(border.map((p) => d[p * 4]));
  const g = median(border.map((p) => d[p * 4 + 1]));
  const b = median(border.map((p) => d[p * 4 + 2]));
  const borderUniformity = border.filter((p) => dist(d, p * 4, r, g, b) <= tolerance).length / border.length;

  // Diffusion depuis le contour
  const bg = new Uint8Array(n);
  const stack: number[] = [];
  for (const p of border) {
    if (!bg[p] && dist(d, p * 4, r, g, b) <= tolerance) {
      bg[p] = 1;
      stack.push(p);
    }
  }
  while (stack.length) {
    const p = stack.pop()!;
    const x = p % w;
    const y = (p - x) / w;
    const next = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, y > 0 ? p - w : -1, y < h - 1 ? p + w : -1];
    for (const q of next) {
      if (q >= 0 && !bg[q] && dist(d, q * 4, r, g, b) <= tolerance) {
        bg[q] = 1;
        stack.push(q);
      }
    }
  }

  // Masque d'opacité, adouci sur le bord par une moyenne locale (le cœur du produit reste à 255)
  let removed = 0;
  const mask = new Float32Array(n);
  for (let p = 0; p < n; p++) {
    mask[p] = bg[p] ? 0 : 1;
    if (bg[p]) removed++;
  }
  const soft = feather > 0 ? boxBlur(mask, w, h, feather) : mask;

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let p = 0; p < n; p++) {
    // Fond : transparent. Produit : opaque, sauf une fine bande dégradée sur son bord.
    const a = bg[p] ? 0 : Math.min(1, soft[p]);
    const alpha = Math.round(a * src.data[p * 4 + 3]);
    d[p * 4 + 3] = alpha;
    if (alpha > 24) {
      const x = p % w;
      const y = (p - x) / w;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  return {
    pixels: { data: d, width: w, height: h },
    bbox: maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 },
    borderUniformity,
    removedShare: removed / n,
  };
}

function boxBlur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  const size = radius * 2 + 1;
  for (let y = 0; y < h; y++) {
    let acc = 0;
    for (let x = -radius; x <= radius; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / size;
      acc += src[y * w + Math.min(w - 1, x + radius + 1)] - src[y * w + Math.max(0, x - radius)];
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -radius; y <= radius; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / size;
      acc += tmp[Math.min(h - 1, y + radius + 1) * w + x] - tmp[Math.max(0, y - radius) * w + x];
    }
  }
  return out;
}
