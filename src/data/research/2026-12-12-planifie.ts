import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 12/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 11/12 : petits lots de déstockage sur Destockplus
 * (France ou UE, pas de douane), trouvés par recherche web « destockplus lot … ».
 * Nouveaux rayons : leggings polaire, jambières, trousses de toilette, chaussettes d'hiver.
 */
const AT = "2026-12-12T05:30:00.000Z";
/** L'annonce des leggings polaire n'a été servie que dans une copie enregistrée le 09/10/2026. */
const AT_LEGGINGS = "2026-10-09T00:29:00.000Z";

const TEXTILE_RISK =
  "Textile, chaussure ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : le coût de revient retient donc le prix + 20 % de TVA. À demander au vendeur avant de commander.";

const MIN_RISK =
  "Le vendeur n'affiche ni minimum de commande ni port pour une petite quantité : le test suppose qu'il accepte de vendre quelques pièces. Demandez un devis avant de payer.";

const LEGGINGS = "https://www.destockplus.com/acheter/c-608418-lot-de-collants-leggings-polaire.html";
const JAMBIERES = "https://www.destockplus.com/acheter/c-687524-jambieres.html";
const TROUSSE = "https://www.destockplus.com/acheter/c-864133-trousse-de-toilette-hommes-femmes.html";
const CHAUSSETTES_DE = "https://www.destockplus.com/acheter/c-959057-1-95-par-paquet-lot-de-chaussettes.html";
const PARAPLUIE = "https://www.destockplus.com/acheter/c-470840-parapluie-manuel.html";
const TROUSSE_PARIS = "https://www.destockplus.com/acheter/c-834189-trousse-de-toilette-petit-modele.html";
const CA_LEGGING = "https://www.c-and-a.com/be/fr/shop/legging-chaud-2266267/1";
const BONPRIX_LEGGING = "https://www.bonprix.fr/produit/legging-thermo-avec-interieur-en-polaire-gris-chine-944733";
const VERTBAUDET_LEGGING = "https://www.laredoute.fr/ppdp/prod-548103244.aspx";
const PRIMARK_JAMBIERES = "https://www.primark.com/fr-be/p/1-paire-de-jambieres-cotelees-ivoire-991186226006";
const ND_TROUSSES = "https://www.natureetdecouvertes.com/v/trousses-de-toilettes";

export const BATCH_2026_12_12: ResearchBatch = {
  run: {
    ref: "2026-12-12-planifie",
    title: "Recherche planifiée : leggings polaire, jambières, trousses de toilette, chaussettes d'hiver",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-12T05:15:00.000Z",
    finished_at: "2026-12-12T05:50:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : petits lots de déstockage sur Destockplus vendus depuis la France ou l'UE (pas de douane). Pistes étudiées : leggings intérieur polaire sans pied (Villeurbanne), jambières (Saint-Étienne), trousse de toilette multi-poches (Muret), paquets de chaussettes d'hiver (Wiesbaden, Allemagne). Écartés sans fiche : parapluie manuel pliable (aucun prix affiché), trousse de toilette PU « Paris » (déjà écartée le 10/12).",
    summary:
      "4 produits étudiés, 3 à tester, 1 déconseillé. Meilleur candidat : la trousse de toilette multi-poches à 0,99 € pièce, ≈ 12 € pour un test de 5 avec TVA prudente et port estimé, soit ≈ 2,39 € de revient, à revendre vers 8 €. Deuxième piste : les leggings intérieur polaire sans pied à 2 €, ≈ 18 € pour 5 (≈ 3,60 € pièce), à vendre vers 8 € sous le legging chaud C&A à 9,99 € ; annonce lue seulement dans une copie du 09/10/2026. Piste faible : des jambières à 0,30 € la paire (≈ 9,60 € pour 10 paires), sans composition ni taille, vendues par lot de 1 000. Déconseillés : les paquets de chaussettes d'Allemagne (minimum 100 paquets, 195 €).",
    sources_checked: [
      { url: TROUSSE, label: "Destockplus : trousse de toilette hommes/femmes (haedjar)", result: "lu" },
      { url: LEGGINGS, label: "Destockplus : lot de collants leggings polaire sans pied (yadimport)", result: "partiel", note: "Page servie dans une copie enregistrée le 09/10/2026 : prix et stock à revérifier." },
      { url: JAMBIERES, label: "Destockplus : jambières (coco42100)", result: "lu" },
      { url: CHAUSSETTES_DE, label: "Destockplus : paquets de chaussettes d'Allemagne (Nipa Stock GmbH)", result: "lu" },
      { url: PARAPLUIE, label: "Destockplus : parapluie manuel (PhilLeq)", result: "lu", note: "Aucun prix affiché : écarté sans fiche." },
      { url: TROUSSE_PARIS, label: "Destockplus : trousse de toilette petit modèle « Paris » (jack bout)", result: "lu", note: "2,50 €, déjà écartée le 10/12 : pas de nouvelle fiche." },
      { url: CA_LEGGING, label: "C&A Belgique : legging chaud", result: "lu", note: "9,99 €, doublure « chaude » sans mention de polaire, matière non affichée." },
      { url: BONPRIX_LEGGING, label: "bonprix : legging thermique avec intérieur en polaire", result: "partiel", note: "17,99 €, page servie dans une copie non datée." },
      { url: VERTBAUDET_LEGGING, label: "La Redoute : Vertbaudet leggings doublés polaire", result: "lu", note: "9,99 €, modèle fille : non retenu comme concurrent." },
      { url: PRIMARK_JAMBIERES, label: "Primark Belgique : 1 paire de jambières côtelées", result: "lu" },
      { url: ND_TROUSSES, label: "Nature & Découvertes : liste des trousses de toilette", result: "lu", note: "24 articles sur 215 affichés ; la moins chère à 14,95 €." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur C&A, bonprix, Primark et Nature & Découvertes, aucun n'étant le même produit.",
      "Aucun vendeur n'affiche de port pour une petite quantité : il est estimé à 6 € par colis. Confiance faible : demandez un devis avant toute commande.",
      "Aucune page ne dit si les prix sont HT ou TTC : le coût de revient retient le prix + 20 % de TVA (hypothèse prudente).",
      "L'annonce des leggings polaire n'a été lue que dans une copie du 09/10/2026 : le stock a pu partir.",
      "Les annonces Destockplus ne sont pas datées. Les notes des vendeurs vont de 2,4 à 2,8 sur 5.",
      "Les trois tests proposés sont chez trois vendeurs différents : les faire tous coûterait ≈ 39,55 €, soit trois ports. Choisissez-en un ou deux.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-haedjar",
      name: "haedjar (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Muret (31600), inscrit le 31/12/2018, note 2,4/5 (annonce 2,8/5). 440 trousses affichées. Port, minimum et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-yadimport",
      name: "yadimport / YAD IMPORT (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Villeurbanne, inscrit le 22/10/2014, note 2,5/5 (annonce 2,9/5). Annonce lue dans une copie du 09/10/2026.",
    },
    {
      ref: "destockplus-coco42100",
      name: "coco42100 (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Saint-Étienne (42000), inscrit le 20/11/2012, note 2,4/5. Lot de 1 000 paires à 190 €, « prix hors livraison ».",
    },
    {
      ref: "destockplus-nipa-stock",
      name: "Nipa Stock GmbH (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "Allemagne",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 100,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Wiesbaden (Allemagne, UE : pas de douane), inscrit le 05/09/2024, note 2,8/5. Minimum 100 paquets.",
    },
  ],
  items: [
    {
      ref: "2026-12-12-trousse-toilette-multi-poches",
      name: "Trousse de toilette multi-poches zippée, hommes et femmes",
      category: "Maroquinerie et trousses",
      verdict: "a_tester",
      supplier_ref: "destockplus-haedjar",
      supplier_name: "haedjar, Muret (31) (Destockplus)",
      supplier_url: TROUSSE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,99 €, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 99,
      unit_price_max_cents: 119,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Trousse de toilette zippée avec une poche avant et trois compartiments en maille à l'intérieur, annoncée en polyester avec doublure nylon, 0,99 € (HT ou TTC non précisé), 440 pièces. Dimensions non indiquées. Test proposé : 5 pièces à 1,19 € (TVA prudente) + port estimé 6 € = 11,95 €. Revient ≈ 2,39 € pièce.",
      characteristics: [
        { label: "Prix", value: "0,99 € (annonce)", status: "confirme" },
        { label: "Fermeture", value: "Fermeture éclair (annonce)", status: "confirme" },
        { label: "Rangements", value: "Poche avant et trois compartiments en maille intérieurs (annonce)", status: "confirme" },
        { label: "Matière", value: "« Polyester résistant », doublure nylon selon l'annonce", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
        { label: "Coloris", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "440 pièces affichées ; annonce non datée ; « plus que quelques jours » selon le vendeur.",
      competition: [
        {
          label: "Nature & Découvertes : trousse de toilette de voyage grande capacité coton et polyester",
          url: ND_TROUSSES,
          price_cents: 1495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Trousse la moins chère de la liste lue ; autre modèle et autre gamme : plafond de prix seulement.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 2,39 € pièce pour 5. Vendue vers 8 €, le test rapporterait ≈ 40 € de chiffre d'affaires pour ≈ 12 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Article utile toute l'année, idée cadeau en décembre.",
        positioning: "Trousse de toilette neuve sans marque vers 8 €, moitié prix de la moins chère de Nature & Découvertes (14,95 €).",
        seasonality: "Toute l'année ; pics probables à Noël et avant l'été (voyages).",
        score: 3,
      },
      risks: [
        "Dimensions, coloris et qualité inconnus : demandez une photo réelle et les mesures avant de payer.",
        "« Signé Haedjar » est le nom du vendeur, pas une marque connue : ne mettez aucune marque dans l'annonce.",
        "Prix très bas : la finition peut être médiocre ; le test de 5 sert à le vérifier.",
        HT_RISK,
        MIN_RISK,
      ],
      sources: [
        { label: "Destockplus : trousse de toilette hommes/femmes (haedjar)", url: TROUSSE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : trousses de toilette, dès 14,95 €", url: ND_TROUSSES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 8 €, très en dessous des trousses d'enseigne (14,95 € et plus), puisque matière et dimensions ne sont pas confirmées.",
        manual_price_cents: null,
      },
      listing: {
        title: "Trousse de toilette zippée multi-poches, neuve",
        description:
          "Trousse de toilette avec fermeture éclair, une poche avant et trois compartiments en filet à l'intérieur.\n\nArticle neuf, vendu par un professionnel.\n\nDimensions : [à mesurer à réception]\nMatière : [à vérifier sur l'étiquette à réception]\nColoris : [à vérifier à réception]\n\nEnvoi rapide.",
        features: ["Fermeture éclair", "Poche avant", "Trois compartiments en filet"],
        keywords: ["trousse de toilette", "trousse voyage", "trousse homme", "trousse femme", "vanity"],
        dimensions: null,
        included: ["1 trousse de toilette"],
      },
      notes: "Demander au vendeur : vente de 5 pièces, port, HT ou TTC, dimensions, coloris et photo réelle.",
    },
    {
      ref: "2026-12-12-leggings-polaire-sans-pied",
      name: "Leggings opaques intérieur polaire sans pied, taille unique",
      category: "Collants et chaussettes",
      verdict: "a_tester",
      supplier_ref: "destockplus-yadimport",
      supplier_name: "yadimport, Villeurbanne (69) (Destockplus)",
      supplier_url: LEGGINGS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 2,00 € (unité supposée la pièce), HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 200,
      unit_price_max_cents: 240,
      price_status: "consulte",
      price_observed_at: AT_LEGGINGS,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de leggings opaques à intérieur polaire, sans pied, taille unique, coloris noir, gris, marine et marron, 2 € (unité et TVA non précisées), 192 pièces. Annonce lue dans une copie du 09/10/2026. Test proposé : 5 pièces à 2,40 € (TVA prudente) + port estimé 6 € = 18 €. Revient ≈ 3,60 € pièce.",
      characteristics: [
        { label: "Prix", value: "2,00 €, unité non précisée (annonce)", status: "confirme" },
        { label: "Taille", value: "Taille unique (annonce)", status: "confirme" },
        { label: "Coloris", value: "Noir, gris, marine, marron (annonce)", status: "confirme" },
        { label: "Intérieur", value: "Polaire (annonce)", status: "non_verifie" },
        { label: "Composition", value: "« Coton et lycra » selon l'annonce, pourcentages non indiqués", status: "non_verifie" },
        { label: "Tour de taille et longueur", value: "Non indiqués", status: "non_verifie" },
      ],
      availability: "192 pièces dans la copie du 09/10/2026 ; stock actuel inconnu.",
      competition: [
        {
          label: "C&A Belgique : legging chaud",
          url: CA_LEGGING,
          price_cents: 999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Legging à doublure chaude de grande enseigne, matière non affichée : plafond de prix, pas le même produit.",
        },
        {
          label: "bonprix : legging thermique avec intérieur en polaire",
          url: BONPRIX_LEGGING,
          price_cents: 1799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Legging polaire en tailles, page servie dans une copie non datée.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 3,60 € pièce pour 5. Vendus vers 8 €, le test rapporterait ≈ 40 € de chiffre d'affaires pour 18 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Article de plein hiver ; la taille unique limite la clientèle.",
        positioning: "Legging polaire neuf vers 8 €, sous le legging chaud C&A à 9,99 € et loin du bonprix à 17,99 €.",
        seasonality: "Décembre à février : le test doit partir vite pour vendre cet hiver.",
        score: 3,
      },
      risks: [
        "Annonce lue dans une copie d'octobre : le stock et le prix ont pu changer.",
        "« Taille unique » sans mesures : précisez le tour de taille dans l'annonce après réception pour éviter les retours.",
        "Composition affirmée par le vendeur seulement : ne l'écrivez pas sans étiquette.",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de collants leggings polaire sans pied (yadimport)", url: LEGGINGS, kind: "fournisseur", observed_at: AT_LEGGINGS, status: "partiel" },
        { label: "C&A Belgique : legging chaud, 9,99 €", url: CA_LEGGING, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "bonprix : legging thermique intérieur polaire, 17,99 €", url: BONPRIX_LEGGING, kind: "concurrence", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 8 €, sous le legging chaud C&A (9,99 €), sans marque et sans composition confirmée.",
        manual_price_cents: null,
      },
      listing: {
        title: "Legging doublé polaire sans pied, neuf",
        description:
          "Legging opaque doublé à l'intérieur, sans pied, taille unique.\n\nArticle neuf, vendu par un professionnel.\n\nTour de taille : [à mesurer à réception]\nLongueur : [à mesurer à réception]\nComposition : [à vérifier sur l'étiquette à réception]\nColoris : [à préciser]\n\nEnvoi rapide.",
        features: ["Doublure intérieure", "Sans pied", "Taille unique"],
        keywords: ["legging polaire", "legging doublé", "legging hiver", "legging femme", "legging chaud"],
        dimensions: null,
        included: ["1 legging"],
      },
      notes: "Demander au vendeur : stock actuel, prix à la pièce, vente de 5 pièces, port, HT ou TTC, mesures et étiquette.",
    },
    {
      ref: "2026-12-12-jambieres-lot-1000",
      name: "Jambières femme (vendues par lot de 1 000 paires)",
      category: "Collants et chaussettes",
      verdict: "a_tester",
      supplier_ref: "destockplus-coco42100",
      supplier_name: "coco42100, Saint-Étienne (42) (Destockplus)",
      supplier_url: JAMBIERES,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 190 € les 1 000 paires, « 0,30 € la paire », hors livraison, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 30,
      unit_price_max_cents: 36,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 10,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de 1 000 paires de jambières à 190 €, soit 0,30 € la paire selon l'annonce, prix hors livraison, HT ou TTC non précisé. Ni composition, ni taille, ni coloris indiqués ; photos sur demande. Test proposé, si le vendeur accepte : 10 paires à 0,36 € (TVA prudente) + port estimé 6 € = 9,60 €. Revient ≈ 0,96 € la paire.",
      characteristics: [
        { label: "Prix", value: "190 € les 1 000 paires, 0,30 € la paire (annonce)", status: "confirme" },
        { label: "Port", value: "Non compris (« prix hors livraison »)", status: "confirme" },
        { label: "Composition", value: "Non indiquée", status: "non_verifie" },
        { label: "Taille et longueur", value: "Non indiquées", status: "non_verifie" },
        { label: "Coloris et maille", value: "Non indiqués", status: "non_verifie" },
      ],
      availability: "1 000 paires ; vente partielle non proposée dans l'annonce.",
      competition: [
        {
          label: "Primark Belgique : 1 paire de jambières côtelées",
          url: PRIMARK_JAMBIERES,
          price_cents: 600,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Jambières côtelées viscose, polyester et nylon : ordre de prix d'une paire neuve en enseigne, autre produit.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 0,96 € la paire pour 10. Une paire seule se vendrait sous les 6 € de Primark, en dessous de la cible de 8 € : il faut vendre par lot de 2 vers 8 €. Tout dépend de la qualité, inconnue.",
        demand: "Non mesurée : aucune donnée Vinted. Accessoire d'hiver et de danse, revenu à la mode.",
        positioning: "Lot de 2 paires neuves vers 8 €, soit 4 € la paire, sous Primark à 6 € la paire.",
        seasonality: "Automne-hiver.",
        score: 2,
      },
      risks: [
        "L'annonce ne vend que le lot de 1 000 paires (190 €, près de deux fois le budget total) : le test n'existe que si le vendeur accepte 10 paires.",
        "0,30 € la paire et aucune caractéristique : la qualité peut être très faible. Exigez des photos réelles avant tout paiement.",
        "Le mot « nine » dans le titre peut être une marque : ne l'écrivez pas dans l'annonce sans étiquette.",
        "Note du vendeur 2,4/5.",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : jambières (coco42100)", url: JAMBIERES, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Primark Belgique : jambières côtelées, 6 €", url: PRIMARK_JAMBIERES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre par lot de 2 paires vers 8 €, sous le prix Primark à la paire, faute de caractéristiques confirmées.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot de 2 paires de jambières, neuves",
        description:
          "Lot de 2 paires de jambières.\n\nArticles neufs, vendus par un professionnel.\n\nLongueur : [à mesurer à réception]\nComposition : [à vérifier sur l'étiquette à réception]\nColoris : [à préciser]\n\nEnvoi rapide.",
        features: ["Lot de 2 paires"],
        keywords: ["jambières", "jambières femme", "guêtres", "jambières tricot", "leg warmers"],
        dimensions: null,
        included: ["2 paires de jambières"],
      },
      notes: "Demander au vendeur : vente de 10 paires, port, HT ou TTC, photos réelles, composition et longueur. Sans réponse claire, abandonner.",
    },
    {
      ref: "2026-12-12-chaussettes-allemagne-paquets",
      name: "Paquets de 2 à 4 paires de chaussettes d'hiver (minimum 100 paquets)",
      category: "Collants et chaussettes",
      verdict: "deconseille",
      supplier_ref: "destockplus-nipa-stock",
      supplier_name: "Nipa Stock GmbH, Wiesbaden (Allemagne) (Destockplus)",
      supplier_url: CHAUSSETTES_DE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 1,95 € le paquet, à partir de 100 pièces, HT/TTC non précisé
      unit_price_min_cents: 195,
      unit_price_max_cents: 195,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 100,
      test_quantity: 100,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Paquets de 2 à 4 paires de chaussettes « catégorie A » d'Allemagne, hommes et femmes, surtout des modèles d'hiver unis et doublés, 1,95 € le paquet à partir de 100 paquets : 195 € au minimum, hors port. Ni composition, ni tailles, ni marques indiquées.",
      characteristics: [
        { label: "Contenu", value: "2 à 4 paires par paquet (annonce)", status: "confirme" },
        { label: "Minimum", value: "100 paquets (annonce)", status: "confirme" },
        { label: "Composition", value: "Non indiquée", status: "non_verifie" },
        { label: "Tailles", value: "« Variées », non précisées", status: "non_verifie" },
      ],
      availability: "2 000 paquets, minimum 100.",
      competition: [],
      analysis: {
        potential: "Nul pour ce budget : le minimum coûte 195 € hors port.",
        demand: "Non mesurée. Les chaussettes en lot sont très concurrencées en enseigne.",
        positioning: "À revoir seulement si le vendeur vend une dizaine de paquets.",
        seasonality: "Automne-hiver.",
        score: 1,
      },
      risks: [
        "Minimum de 100 paquets = 195 € hors port : près de deux fois le budget total de 100 €.",
        "Contenu variable (2 à 4 paires, tailles mêlées) : difficile de faire des annonces homogènes.",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : paquets de chaussettes d'Allemagne (Nipa Stock GmbH)", url: CHAUSSETTES_DE, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : commande minimale de 100 paquets, très au-dessus du plafond de test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
