// Génère les icônes PNG de la PWA à partir du logo SVG (nécessite Playwright).
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";

const svg = readFileSync(new URL("../public/icon.svg", import.meta.url), "utf8");
const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const page = await browser.newPage();
for (const [size, file, inset] of [
  [192, "icon-192.png", 0],
  [512, "icon-512.png", 0],
  [180, "apple-touch-icon.png", 0],
]) {
  await page.setViewportSize({ width: size, height: size });
  // Fond plein (pas de coins arrondis : iOS et Android appliquent leur propre masque)
  const body = svg.replace('rx="6"', 'rx="0"');
  await page.setContent(
    `<html><body style="margin:0;background:#2b5c4f"><div style="padding:${inset}px">${body.replace("<svg ", `<svg width="${size}" height="${size}" `)}</div></body></html>`,
  );
  await page.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname, omitBackground: false });
}
await browser.close();
