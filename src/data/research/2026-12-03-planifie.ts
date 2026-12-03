import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 03/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 */
const AT = "2026-12-03T05:50:00.000Z";

const IMPORT_RISK =
  "Frais d'import estimés : TVA à l'importation 20 % (non récupérable en franchise de TVA) + droit forfaitaire 3 € et frais de traitement 2 € par catégorie d'article et par colis (douane.gouv.fr). Le régime exact d'un achat professionnel sur Alibaba reste à confirmer au moment de la commande.";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles (Refashion) avant de vendre en volume.";

const PRICE_EUR_NOTE =
  "Prix affiché en euros par la version française d'Alibaba (conversion faite par le site) : le montant réel est fixé au panier.";

const DOUANE_SOURCE = {
  label: "Douane : petits colis",
  url: "https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne",
  kind: "reglementation" as const,
  observed_at: AT,
  status: "lu" as const,
};

export const BATCH_2026_12_03: ResearchBatch = {
  run: {
    ref: "2026-12-03-planifie",
    title: "Recherche planifiée : gants, serre-tête, porte-monnaie et housse de coussin",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-03T05:32:00.000Z",
    finished_at: "2026-12-03T06:20:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Pistes étudiées : gants tactiles en maille, serre-tête rembourré en velours, petit porte-monnaie zippé pour femme, housse de coussin en velours.",
    summary:
      "4 produits étudiés. Meilleur candidat : les gants tactiles en maille (0,37 € la paire, minimum 2 paires, 4 683 ventes, prix lu mot à mot) ; un test de 10 paires revient à environ 27,40 € tout compris, soit ≈ 2,75 € par paire, face à des gants tactiles de marque vendus 17,99 € chez Isotoner. 2 autres pistes à tester, sans aucun concurrent lisible : le serre-tête rembourré en velours (0,75 €, minimum 2) et le petit porte-monnaie zippé (0,81 €, minimum 2). 1 produit déconseillé : la housse de coussin en velours, vendue 6,99 € neuve chez Auchan et sans aucune page fournisseur lisible. Les frais de port depuis la Chine ne sont affichés nulle part : ils sont estimés.",
    sources_checked: [
      { url: "https://french.alibaba.com/g/smart-touch-knitted-gloves.html", label: "Alibaba : gants tactiles tricotés", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre retenue), seconde moitié via un résumé automatique." },
      { url: "https://french.alibaba.com/g/touchscreen-friendly-gloves.html", label: "Alibaba : gants compatibles écran tactile", result: "partiel", note: "Même liste que la page précédente ; seconde moitié résumée." },
      { url: "https://french.alibaba.com/products/knit-wool-gloves.html", label: "Alibaba : gants en laine tricotés", result: "lu", note: "Lue en entier, mais ne contient que des chaussettes et un bonnet." },
      { url: "https://french.alibaba.com/f/serre-tete-velours.html", label: "Alibaba : serre-tête en velours", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre retenue), seconde moitié résumée." },
      { url: "https://french.alibaba.com/wholesale/Vente-en-gros-serre-tete-bandeau.html", label: "Alibaba : serre-tête bandeau", result: "bloque", note: "Erreur côté site." },
      { url: "https://french.alibaba.com/g/women's-small-wallet-with-zipper.html", label: "Alibaba : petits portefeuilles zippés pour femme", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre retenue), seconde moitié résumée." },
      { url: "https://french.alibaba.com/g/womens-small-zip-wallet.html", label: "Alibaba : petits portefeuilles zippés (variante)", result: "partiel", note: "Même liste que la page précédente ; seconde moitié résumée." },
      { url: "https://french.alibaba.com/product-detail/Wholesale-mini-woman-wallets-coin-purse-1600742748486.html", label: "Alibaba : fiche mini porte-monnaie", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://www.alibaba.com/showroom/45x45cm-velvet-cushion-cover.html", label: "Alibaba (anglais) : housses de coussin velours 45 × 45", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://french.alibaba.com/product-detail/Wholesale-Custom-45-x-45-cm-1600794107489.html", label: "Alibaba : fiche housse de coussin velours 45 × 45", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://french.alibaba.com/g/cojin-45x45.html", label: "Alibaba : housses de coussin 45 × 45", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://french.alibaba.com/g/cushion-cover.html", label: "Alibaba : housses de coussin", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.laredoute.fr/ppdp/prod-601387948.aspx", label: "La Redoute : gants tactiles Isotoner", result: "lu" },
      { url: "https://www.laredoute.fr/ppdp/prod-548318768.aspx", label: "La Redoute : gants tactiles en cuir Isotoner", result: "lu" },
      { url: "https://www.laredoute.fr/ppdp/prod-601943594.aspx", label: "La Redoute : housse de coussin velours Brimo", result: "lu" },
      { url: "https://www.auchan.fr/douceur-d-interieur-housse-de-coussin-velours-uni-solange-40x40cm-gris/pr-f03a5acc-241c-401d-aed8-7874798a58f8", label: "Auchan : housse de coussin velours Solange", result: "lu" },
      { url: "https://www.laredoute.fr/pplp/cat-355886.aspx", label: "La Redoute : accessoires cheveux", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.laredoute.fr/ppdp/prod-508818415.aspx", label: "La Redoute : porte-monnaie femme (et 3 autres fiches porte-monnaie)", result: "bloque", note: "Erreur côté site sur les 4 fiches essayées." },
      { url: "https://www.primark.com/fr-be/p/porte-cartes-zippe-ecru-991173328108", label: "Primark : porte-cartes zippé", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.action.com/fr-fr/p/3218111/housse-de-coussin/", label: "Action : housse de coussin", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount", result: "bloque", note: "Non consultés : interdits par robots.txt ou inaccessibles (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé.",
      "Toutes les fiches produit Alibaba testées ce jour renvoient une page vide : photos, dimensions, poids et frais de port fournisseur n'ont pas pu être lus.",
      "Aucun concurrent strictement identique n'a été trouvé : tous sont marqués non comparables, et les prix conseillés reposent sur vos objectifs de marge.",
      "Serre-tête et porte-monnaie : aucune page concurrente lisible (La Redoute, Primark et la catégorie accessoires cheveux ont échoué) ; la demande n'est pas mesurée.",
      "Frais de port Chine → France non affichés : estimés à 15 € par petit colis. Confiance faible. Vérifiez au panier : c'est le premier poste de coût des tests.",
      "Housse de coussin : aucune page fournisseur lisible, donc aucun coût de revient.",
    ],
  },
  suppliers: [
    {
      ref: "alibaba",
      name: "Alibaba.com (place de marché B2B)",
      website: "https://french.alibaba.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes:
        "Place de marché de fabricants et grossistes. Minimum de commande variable selon le vendeur. Délais et frais de port affichés au panier seulement.",
    },
  ],
  items: [
    {
      ref: "2026-12-03-gants-tactiles-maille",
      name: "Gants en maille unis, bout des doigts tactile",
      category: "Accessoires de mode",
      verdict: "a_tester",
      supplier_ref: "alibaba",
      supplier_name: "Yiwu Longchen Knitting Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Unisex-Winter-Sports-for-Touch-Screen_1601381076501.html",
      reference_image_url: null,
      reference_image_note: "Photo fournisseur non lisible automatiquement : ouvrez le lien fournisseur et ajoutez-la dans le Photo Studio.",
      unit_price_min_cents: 37,
      unit_price_max_cents: 37,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 10,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (10 × 0,37 € + 15 € de port estimé)
      customs_duty_cents: 874,
      description:
        "Gants d'hiver unisexes en maille, unis, présentés comme compatibles avec les écrans tactiles dans le titre. 0,3704 € la paire, minimum 2 paires, 4 683 ventes affichées sur Alibaba.",
      characteristics: [
        { label: "Fabrication", value: "Maille (titre de l'annonce)", status: "confirme" },
        { label: "Taille", value: "Unisexe selon le titre ; taille exacte non affichée", status: "non_verifie" },
        { label: "Compatibilité écran tactile", value: "Annoncée dans le titre, non testée : ne pas l'annoncer avant essai", status: "non_verifie" },
        { label: "Composition", value: "Non affichée", status: "non_verifie" },
        { label: "Coloris", value: "« Unicolores » selon le titre ; coloris disponibles non affichés", status: "non_verifie" },
      ],
      availability: "4 683 ventes affichées sur la liste Alibaba au 03/12/2026 ; stock non affiché.",
      competition: [
        {
          label: "La Redoute (vendeur Isotoner) : gants tactiles doublés imitation fourrure, microfibre",
          url: "https://www.laredoute.fr/ppdp/prod-601387948.aspx",
          price_cents: 1799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit de marque, doublé, 51 % viscose, 41 % polyester, 8 % élasthanne. Affiché « bientôt disponible ».",
        },
        {
          label: "La Redoute (vendeur Isotoner) : gants tactiles en cuir d'agneau",
          url: "https://www.laredoute.fr/ppdp/prod-548318768.aspx",
          price_cents: 5490,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Cuir, haut de gamme : repère de prix seulement.",
        },
      ],
      analysis: {
        potential:
          "Revient estimé ≈ 2,75 € la paire pour un test de 10 paires. Marge large même à 8 €, si la fonction tactile et la tenue de la maille sont correctes.",
        demand: "Fort volume chez le fournisseur (4 683 ventes). Pleine saison en décembre. Demande Vinted non mesurée.",
        positioning: "Gants tactiles basiques sans marque, très en dessous des gants de marque (17,99 € chez Isotoner).",
        seasonality: "Novembre à février ; invendables au printemps.",
        score: 3,
      },
      risks: [
        "Saison courte : commandez tout de suite ou attendez l'automne prochain. Un délai de livraison de 2 à 3 semaines mange une partie de la saison.",
        "Les enseignes à petit prix vendent probablement des gants en maille autour de 5 € (non vérifié ce jour) : le prix Vinted pourrait plafonner près de 8 €.",
        "Fonction tactile non testée : n'en parlez dans l'annonce qu'après l'avoir essayée vous-même.",
        IMPORT_RISK,
        TEXTILE_RISK,
        PRICE_EUR_NOTE,
      ],
      sources: [
        { label: "Alibaba : liste « gants tactiles tricotés »", url: "https://french.alibaba.com/g/smart-touch-knitted-gloves.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "La Redoute : gants tactiles Isotoner 17,99 €", url: "https://www.laredoute.fr/ppdp/prod-601387948.aspx", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "La Redoute : gants tactiles cuir Isotoner 54,90 €", url: "https://www.laredoute.fr/ppdp/prod-548318768.aspx", kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "superieur",
        rationale:
          "Les paliers compétitif et standard tombent sous 8 €, le plancher visé sur Vinted. Le palier « marge supérieure » reste très en dessous des gants de marque (17,99 €). Aucun concurrent identique relevé.",
        manual_price_cents: null,
      },
      listing: {
        title: "Gants en maille unis, neufs",
        description:
          "Gants en maille, unis, chauds pour l'hiver.\n\nArticle neuf, vendu par un professionnel.\n\nTaille : [à mesurer à réception]\nComposition : [à lire sur l'étiquette à réception]\nCouleur : [à préciser à réception]\nUsage sur écran tactile : [à tester à réception]\n\nEnvoi rapide et soigné.",
        features: ["Maille", "Coloris uni"],
        keywords: ["gants hiver", "gants maille", "gants femme", "gants homme", "gants unisexe"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-03-serre-tete-velours-rembourre",
      name: "Serre-tête rembourré en velours, couleur unie",
      category: "Accessoires cheveux",
      verdict: "a_tester",
      supplier_ref: "alibaba",
      supplier_name: "Hangzhou Ruichen Accessory Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Wholesale-Autumn-Winter-Gold-Velvet-Sponge_1601763410500.html",
      reference_image_url: null,
      reference_image_note: "Photo fournisseur non lisible automatiquement : ouvrez le lien fournisseur et ajoutez-la dans le Photo Studio.",
      unit_price_min_cents: 75,
      unit_price_max_cents: 75,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 6,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (6 × 0,75 € + 15 € de port estimé)
      customs_duty_cents: 890,
      description:
        "Bandeau pour cheveux en velours avec rembourrage en éponge, couleur unie, présenté pour femmes et pour l'automne-hiver. 0,746 € pièce, minimum 2 pièces, 50 ventes affichées sur Alibaba.",
      characteristics: [
        { label: "Matière", value: "Velours, rembourrage en éponge (titre de l'annonce)", status: "confirme" },
        { label: "Coloris", value: "Couleur unie ; coloris disponibles non affichés", status: "non_verifie" },
        { label: "Largeur et tour de tête", value: "Non affichés", status: "non_verifie" },
        { label: "Composition", value: "Non affichée", status: "non_verifie" },
      ],
      availability: "50 ventes affichées sur la liste Alibaba au 03/12/2026 ; stock non affiché.",
      competition: [],
      analysis: {
        potential:
          "Revient estimé ≈ 4,73 € pièce pour un test de 6 pièces. Marge correcte à 9,90 €, mais aucun prix concurrent n'a pu être lu.",
        demand: "Faible volume chez ce fournisseur (50 ventes). Accessoire de saison (fêtes de fin d'année). Demande Vinted non mesurée.",
        positioning: "Serre-tête rembourré « tendance » sans marque, à petit prix.",
        seasonality: "Octobre à février (velours, fêtes).",
        score: 2,
      },
      risks: [
        "Aucune page concurrente lisible : le prix de revente n'est pas validé. Regardez vous-même les prix de serre-tête velours neufs en enseigne avant de commander.",
        "Le titre fournisseur contient « RUICHEN », nom du fournisseur : ne le reprenez pas dans l'annonce.",
        "Qualité du rembourrage inconnue : un test de 6 pièces suffit pour juger.",
        IMPORT_RISK,
        TEXTILE_RISK,
        PRICE_EUR_NOTE,
      ],
      sources: [
        { label: "Alibaba : liste « serre-tête velours »", url: "https://french.alibaba.com/f/serre-tete-velours.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "standard",
        rationale:
          "Aucun concurrent relevé : le prix vient de vos objectifs de marge. Le palier standard (≈ 9,90 €) dépasse le plancher de 8 € ; le palier compétitif tombe sous 8 €. Recalculez après avoir relevé un prix d'enseigne.",
        manual_price_cents: null,
      },
      listing: {
        title: "Serre-tête rembourré velours, neuf",
        description:
          "Serre-tête rembourré effet velours, couleur unie.\n\nArticle neuf, vendu par un professionnel.\n\nLargeur : [à mesurer à réception]\nCouleur : [à préciser à réception]\nComposition : [à lire sur l'étiquette à réception]\n\nEnvoi rapide et soigné.",
        features: ["Effet velours", "Rembourré"],
        keywords: ["serre-tête", "serre-tête velours", "headband", "bandeau rembourré", "accessoire cheveux"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-03-porte-monnaie-zippe-femme",
      name: "Petit porte-monnaie et porte-cartes zippé pour femme",
      category: "Petite maroquinerie",
      verdict: "a_tester",
      supplier_ref: "alibaba",
      supplier_name: "Yiwu Aohao E-Commerce Firm (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Women-s-Short-Wallet-2025-Cross_1601759622643.html",
      reference_image_url: null,
      reference_image_note: "Photo fournisseur non lisible automatiquement : ouvrez le lien fournisseur et ajoutez-la dans le Photo Studio.",
      unit_price_min_cents: 81,
      unit_price_max_cents: 81,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 6,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (6 × 0,81 € + 15 € de port estimé)
      customs_duty_cents: 897,
      description:
        "Portefeuille court pour femme avec porte-monnaie zippé et plusieurs emplacements pour cartes, doublure en polyester. 0,8056 € pièce (0,9167 € avant remise de 12 %), minimum 2 pièces, 77 ventes affichées sur Alibaba.",
      characteristics: [
        { label: "Compartiment monnaie", value: "Zippé (titre de l'annonce)", status: "confirme" },
        { label: "Doublure", value: "Polyester (titre de l'annonce)", status: "confirme" },
        { label: "Matière extérieure", value: "Non affichée", status: "non_verifie" },
        { label: "Nombre d'emplacements pour cartes", value: "« Plusieurs » selon le titre ; nombre exact non affiché", status: "non_verifie" },
        { label: "Dimensions", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "77 ventes affichées sur la liste Alibaba au 03/12/2026 ; stock non affiché.",
      competition: [],
      analysis: {
        potential:
          "Revient estimé ≈ 4,81 € pièce pour un test de 6 pièces. Marge correcte à 9,90 € si la finition est propre, mais aucun prix concurrent n'a pu être lu.",
        demand: "Volume modéré chez le fournisseur (77 ventes). Petit cadeau de fin d'année. Demande Vinted non mesurée.",
        positioning: "Porte-monnaie compact sans marque, à petit prix.",
        seasonality: "Toute l'année, pic attendu en décembre (cadeau).",
        score: 2,
      },
      risks: [
        "Matière extérieure inconnue : n'écrivez jamais « cuir » dans l'annonce.",
        "Aucune page concurrente lisible : le prix de revente n'est pas validé.",
        "Vérifiez à réception que le modèle ne reprend aucun motif ou logo de marque.",
        IMPORT_RISK,
        PRICE_EUR_NOTE,
      ],
      sources: [
        { label: "Alibaba : liste « petit portefeuille zippé pour femme »", url: "https://french.alibaba.com/g/women's-small-wallet-with-zipper.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "standard",
        rationale:
          "Aucun concurrent relevé : le prix vient de vos objectifs de marge. Le palier standard (≈ 9,90 €) dépasse le plancher de 8 € ; le palier compétitif tombe sous 8 €. Recalculez après avoir relevé un prix d'enseigne.",
        manual_price_cents: null,
      },
      listing: {
        title: "Petit porte-monnaie porte-cartes zippé, neuf",
        description:
          "Petit porte-monnaie avec compartiment zippé et emplacements pour cartes.\n\nArticle neuf, vendu par un professionnel.\n\nDimensions : [à mesurer à réception]\nMatière : [à lire sur l'étiquette à réception]\nNombre d'emplacements pour cartes : [à compter à réception]\nCouleur : [à préciser à réception]\n\nEnvoi rapide et soigné.",
        features: ["Compartiment monnaie zippé", "Emplacements pour cartes"],
        keywords: ["porte-monnaie", "porte-cartes", "petit portefeuille", "portefeuille femme", "porte-monnaie zippé"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-03-housse-coussin-velours",
      name: "Housse de coussin en velours, 40 × 40 ou 45 × 45 cm",
      category: "Décoration",
      verdict: "deconseille",
      supplier_name: null,
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: null,
      unit_price_max_cents: null,
      price_status: "estime",
      price_observed_at: null,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Housse de coussin seule (sans garnissage) en velours. Déconseillée : Auchan vend une housse velours 40 × 40 cm neuve à 6,99 €, sous le plancher de 8 € visé sur Vinted, et aucune page fournisseur n'a pu être lue.",
      characteristics: [],
      availability: null,
      competition: [
        {
          label: "Auchan (vendeur Paris Prix) : housse de coussin velours uni Solange 40 × 40 cm, gris, 100 % polyester",
          url: "https://www.auchan.fr/douceur-d-interieur-housse-de-coussin-velours-uni-solange-40x40cm-gris/pr-f03a5acc-241c-401d-aed8-7874798a58f8",
          price_cents: 699,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même type de produit ; aucun produit fournisseur à comparer. Prix barré 7,99 €, poids affiché 0,09 kg.",
        },
        {
          label: "La Redoute Intérieurs : housse de coussin Brimo 40 × 40 cm, velours 100 % coton",
          url: "https://www.laredoute.fr/ppdp/prod-601943594.aspx",
          price_cents: 1999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Velours de coton, gamme supérieure. Affiché « bientôt disponible ».",
        },
      ],
      analysis: {
        potential: "Faible : une housse velours polyester neuve coûte 6,99 € en grande surface, et le volume d'une housse grossit le colis Vinted.",
        demand: "Rayon très concurrencé par les enseignes de décoration à petit prix.",
        positioning: "Impossible de se placer au-dessus de 8 € sans matière noble (coton) ni motif original.",
        seasonality: "Toute l'année, pic à l'automne.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par les enseignes (6,99 € chez Auchan) : sous la fourchette 8 à 25 € visée.",
        "Aucun fournisseur lisible : toutes les pages Alibaba de housses étaient vides ou en erreur.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Auchan : housse velours Solange 6,99 €", url: "https://www.auchan.fr/douceur-d-interieur-housse-de-coussin-velours-uni-solange-40x40cm-gris/pr-f03a5acc-241c-401d-aed8-7874798a58f8", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "La Redoute : housse velours Brimo 19,99 €", url: "https://www.laredoute.fr/ppdp/prod-601943594.aspx", kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé et sans prix d'achat vérifié : aucun calcul possible.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
