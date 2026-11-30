/**
 * Lecture d'un lien produit SANS télécharger la page : tout est déduit de l'adresse elle-même.
 * Les grands sites marchands interdisent la lecture automatique de leurs pages ; l'adresse,
 * elle, contient souvent le nom du produit et son identifiant.
 */

export interface KnownSite {
  key: string;
  name: string;
  /** Domaine racine (sans sous-domaine). */
  domains: string[];
}

export const KNOWN_SITES: KnownSite[] = [
  { key: "aliexpress", name: "AliExpress", domains: ["aliexpress.com", "aliexpress.us", "aliexpress.ru"] },
  { key: "temu", name: "Temu", domains: ["temu.com"] },
  { key: "shein", name: "SHEIN", domains: ["shein.com", "shein.fr"] },
  { key: "amazon", name: "Amazon", domains: ["amazon.fr", "amazon.com", "amazon.de", "amazon.es", "amazon.it", "amazon.co.uk", "amzn.eu", "amzn.to"] },
  { key: "alibaba", name: "Alibaba", domains: ["alibaba.com"] },
  { key: "cj", name: "CJ Dropshipping", domains: ["cjdropshipping.com"] },
  { key: "vinted", name: "Vinted", domains: ["vinted.fr", "vinted.com", "vinted.be", "vinted.es", "vinted.it", "vinted.de"] },
  { key: "leboncoin", name: "leboncoin", domains: ["leboncoin.fr"] },
  { key: "ebay", name: "eBay", domains: ["ebay.fr", "ebay.com", "ebay.de"] },
  { key: "cdiscount", name: "Cdiscount", domains: ["cdiscount.com"] },
  { key: "etsy", name: "Etsy", domains: ["etsy.com"] },
  { key: "dhgate", name: "DHgate", domains: ["dhgate.com"] },
  { key: "1688", name: "1688", domains: ["1688.com"] },
];

/** Sous-domaines servant aux liens courts / de partage, sans nom de produit. */
const SHORT_HOSTS = ["a.aliexpress.com", "s.click.aliexpress.com", "amzn.eu", "amzn.to", "share.temu.com", "api.shein.com", "onelink.shein.com", "vinted.page.link"];

export interface ParsedLink {
  url: string;
  host: string;
  site: KnownSite | null;
  /** Nom de produit lisible déduit de l'adresse, ou null si l'adresse n'en contient pas. */
  title: string | null;
  externalId: string | null;
  /** Lien court ou de partage : l'adresse ne contient pas d'information sur le produit. */
  isShortLink: boolean;
}

/** Retrouve la première adresse web dans un texte collé (les applis ajoutent souvent du texte autour). */
export function extractUrl(text: string): string | null {
  const m = text.match(/https?:\/\/[^\s<>"']+/i);
  if (!m) return null;
  return m[0].replace(/[),.;!?]+$/, "");
}

function siteFor(host: string): KnownSite | null {
  const h = host.toLowerCase().replace(/^www\./, "");
  return KNOWN_SITES.find((s) => s.domains.some((d) => h === d || h.endsWith(`.${d}`))) ?? null;
}

const SMALL_WORDS = new Set(["de", "du", "des", "la", "le", "les", "et", "en", "pour", "avec", "a", "à", "au", "aux", "of", "for", "and", "with", "the", "in", "on", "to"]);

/** « lampe-de-chevet-LED_tactile » → « Lampe de chevet LED tactile » */
export function humanizeSlug(slug: string): string | null {
  let s = slug;
  try {
    s = decodeURIComponent(s);
  } catch {
    /* garder tel quel */
  }
  s = s
    .replace(/\.(html?|php|aspx?)$/i, "")
    .replace(/[-_+]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = s.split(" ").filter(Boolean);
  // Identifiants techniques seuls : pas un titre
  const meaningful = words.filter((w) => /[a-zà-ÿ]{2,}/i.test(w) && !/^\d+$/.test(w));
  if (meaningful.length < 2) return null;
  const out = words
    .filter((w) => !/^[a-z]?\d{5,}$/i.test(w)) // retire les longs numéros
    .map((w, i) => {
      if (/^[A-Z0-9]{2,}$/.test(w)) return w; // sigles : LED, USB, XL
      const lower = w.toLowerCase();
      if (i > 0 && SMALL_WORDS.has(lower)) return lower;
      return i === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(" ")
    .trim();
  return out.length >= 3 ? out.slice(0, 160) : null;
}

export function parseProductLink(input: string): ParsedLink | null {
  const raw = extractUrl(input.trim()) ?? (/^[\w-]+(\.[\w-]+)+\//.test(input.trim()) ? `https://${input.trim()}` : null);
  if (!raw) return null;
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase();
  const site = siteFor(host);
  const path = u.pathname;
  const segments = path.split("/").filter(Boolean);
  let title: string | null = null;
  let externalId: string | null = null;

  switch (site?.key) {
    case "aliexpress": {
      externalId = path.match(/\/item\/(\d+)/)?.[1] ?? null;
      break;
    }
    case "temu": {
      // /fr/lampe-de-chevet-g-601099512345678.html
      const m = segments.at(-1)?.match(/^(.*)-g-(\d+)\.html$/);
      if (m) {
        title = humanizeSlug(m[1]);
        externalId = m[2];
      }
      break;
    }
    case "shein": {
      // /Robe-Longue-Fleurie-p-12345678.html (ou -cat-)
      const m = segments.at(-1)?.match(/^(.*)-p-(\d+)(?:-cat-\d+)?\.html$/);
      if (m) {
        title = humanizeSlug(m[1]);
        externalId = m[2];
      }
      break;
    }
    case "amazon": {
      // /Nom-Du-Produit/dp/B0ABC12345
      const dp = segments.findIndex((s) => s === "dp" || s === "gp");
      externalId = path.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i)?.[1] ?? null;
      if (dp > 0) title = humanizeSlug(segments[dp - 1]);
      break;
    }
    case "alibaba": {
      // /product-detail/Nom-du-produit_1600123456789.html
      const m = segments.at(-1)?.match(/^(.*)_(\d+)\.html$/);
      if (m) {
        title = humanizeSlug(m[1]);
        externalId = m[2];
      }
      break;
    }
    case "cj": {
      // /product/nom-du-produit-p-1234-ABCD.html
      const m = segments.at(-1)?.match(/^(.*)-p-([\w-]+)\.html$/);
      if (m) {
        title = humanizeSlug(m[1]);
        externalId = m[2];
      }
      break;
    }
    case "vinted": {
      // /items/1234567-nom-de-l-article
      const m = path.match(/\/items\/(\d+)-([^/]+)/);
      if (m) {
        externalId = m[1];
        title = humanizeSlug(m[2]);
      }
      break;
    }
    case "etsy": {
      // /fr/listing/123456/nom-de-l-objet
      const m = path.match(/\/listing\/(\d+)\/([^/]+)/);
      if (m) {
        externalId = m[1];
        title = humanizeSlug(m[2]);
      }
      break;
    }
    case "ebay": {
      externalId = path.match(/\/itm\/(?:[^/]+\/)?(\d{9,})/)?.[1] ?? null;
      const m = path.match(/\/itm\/([^/]+)\/\d+/);
      if (m) title = humanizeSlug(m[1]);
      break;
    }
    default: {
      const last = segments.filter((s) => !/^(fr|en|fr-fr|products?|produit|p|item|dp|shop|boutique)$/i.test(s)).at(-1);
      if (last) title = humanizeSlug(last);
    }
  }

  const isShortLink = SHORT_HOSTS.some((h) => host === h || host.endsWith(`.${h}`)) || (!title && !externalId && segments.length <= 1);
  // Nettoie les paramètres de suivi : l'adresse enregistrée reste courte et stable
  const clean = new URL(u.toString());
  for (const k of [...clean.searchParams.keys()]) {
    if (/^(utm_|spm|scm|_t|aff|pvid|algo|gatewayAdapt|ref|refer|share|src|sk|sp_|mp|pd_rd|th|psc)/i.test(k)) clean.searchParams.delete(k);
  }
  clean.hash = "";
  return { url: clean.toString(), host, site, title, externalId, isShortLink };
}
