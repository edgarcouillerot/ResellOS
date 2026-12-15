import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 15/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 14/12 : annonces Destockplus trouvées par recherche web
 * « destockplus lot … ». Nouveau rayon : bracelets fantaisie (pierres, perles, coquillages),
 * plus un lot de chaussettes d'hiver.
 */
const AT = "2026-12-15T05:30:00.000Z";

const TEXTILE_RISK =
  "Textile ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : le coût de revient retient donc le prix + 20 % de TVA. À demander au vendeur avant de commander.";

const MIN_RISK =
  "Le vendeur n'affiche ni minimum de commande ni port pour une petite quantité : le test suppose qu'il accepte de vendre quelques pièces. Demandez un devis avant de payer.";

const JEWEL_RISK =
  "Bijou fantaisie au contact de la peau : le règlement REACH limite le nickel, le plomb et le cadmium. L'annonce ne fournit aucun document : demandez une attestation au vendeur, sinon n'écrivez rien sur la composition des métaux.";

const STONE_RISK =
  "Pierres « naturelles » et vertus des pierres : affirmations du vendeur seulement. N'écrivez ni la nature exacte des pierres ni aucune vertu (bien-être, protection, émotions) dans l'annonce : ce serait une allégation non vérifiée, voire trompeuse.";

const AKING = "https://www.destockplus.com/acheter/c-303836-lots-de-bracelets-en-pierre-fines.html";
const WOLFEYE = "https://www.destockplus.com/acheter/c-935172-bracelet-perle-femme-homme-artisanal.html";
const COQUILLAGE = "https://www.destockplus.com/acheter/c-494340-lot-de-12-bracelets-coquillage.html";
const FIMO = "https://www.destockplus.com/acheter/c-528555-lot-de-12-bracelets-fimo-perles.html";
const NIPA = "https://www.destockplus.com/acheter/c-959057-1-95-par-paquet-lot-de-chaussettes.html";
const OEIL_TIGRE_PARIS = "https://www.destockplus.com/acheter/c-923621-bracelet-oeil-de-tigre-perles-8mm.html";
const CHAUSSETTES_MIF = "https://www.destockplus.com/acheter/c-907790-lot-chaussettes-homme-made-in-france.html";
const ND_OEIL_HEMATITE = "https://www.natureetdecouvertes.com/bijoux/hommes/bijoux-homme/bracelet-homme-oeil-de-tigre-et-hematite-93653670";
const ND_PIERRE_8MM = "https://www.natureetdecouvertes.com/bijoux/bracelets/bracelets/bracelet-elastique-en-perles-de-pierre-naturelle-71156660";
const ND_CAURI = "https://www.natureetdecouvertes.com/bijoux/bracelets/joncs/bracelet-jonc-coquillage-cauri-97804680";
const GINGER_CHIPS = "https://www.gingerlilybeads.com/collections/idees-cadeaux-fete-des-meres/products/bracelet-elastique-chips-aventurine-92711";
const CULTURA_OEIL = "https://www.cultura.com/p-bracelet-oeil-de-tigre-8-mm-4148328.html";
const PRIMARK_COQUILLAGES = "https://www.primark.com/fr-fr/p/lot-de-5-bracelets-damitie-a-coquillages-bleu-991172944505";

export const BATCH_2026_12_15: ResearchBatch = {
  run: {
    ref: "2026-12-15-planifie",
    title: "Recherche planifiée : bracelets chips de pierres, bracelets perles 8 mm, bracelets coquillage, bracelets Fimo, chaussettes d'hiver",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-15T05:10:00.000Z",
    finished_at: "2026-12-15T05:55:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : annonces Destockplus. Pistes étudiées : bracelets multi-rangs en chips de pierres (AKING, Lumes), bracelets perles 8 mm faits main (WolfEyeLegendsJewerly, Auberchicourt), lot de 12 bracelets coquillage (Vivelesbijoux, Saint-Gély-du-Fesc), lot de 12 bracelets « Fimo Perles » (lyberta.distribution, Eyliac), paquets de chaussettes d'hiver (Nipa Stock, Allemagne). Écartés sans fiche : bracelet œil de tigre à 10 € pièce (Paris, plus cher que le fait-main à 5 €), lot de 1 126 paires de chaussettes « Made in France » (3 380 € HT).",
    summary:
      "5 produits étudiés, 3 à tester, 2 déconseillés. Meilleur candidat : les bracelets multi-rangs en chips de pierres à 2 € HT (AKING, minimum 5), soit 18 € pour un test de 5 avec TVA et port estimé, ≈ 3,60 € de revient, à revendre vers 8 € ; marge correcte mais prix de revente bas, car un bracelet chips simple se vend 4,16 € chez un détaillant de perles. Deux autres pistes plus faibles : le bracelet perles 8 mm fait main à 5 € (≈ 8 € de revient pour 3, contre 14,95 € à 19,90 € pour des bracelets proches chez Nature & Découvertes) et le lot de 12 bracelets coquillage à 19,20 € (≈ 2,42 € de revient, 29,04 € de test, mais article d'été vendu en décembre). Déconseillés : bracelets Fimo (commande minimale 200 € HT) et chaussettes Nipa Stock (minimum 100 paquets, ≈ 242 €).",
    sources_checked: [
      { url: AKING, label: "Destockplus : bracelets multi-rangs chips de pierres, 2 € HT, minimum 5 (AKING, Lumes)", result: "lu" },
      { url: WOLFEYE, label: "Destockplus : bracelet perles 8 mm fait main, 5 € (WolfEyeLegendsJewerly, Auberchicourt)", result: "lu" },
      { url: COQUILLAGE, label: "Destockplus : lot de 12 bracelets coquillage, 19,20 € (Vivelesbijoux, Saint-Gély-du-Fesc)", result: "lu" },
      { url: FIMO, label: "Destockplus : lot de 12 bracelets « Fimo Perles », 29,98 € HT (lyberta.distribution, Eyliac)", result: "lu" },
      { url: NIPA, label: "Destockplus : chaussettes d'hiver, 1,95 € le paquet, minimum 100 (Nipa Stock GmbH, Wiesbaden)", result: "lu" },
      { url: OEIL_TIGRE_PARIS, label: "Destockplus : bracelet œil de tigre 8 mm, 10 € pièce ou 50 € les 10 (Paris 9e)", result: "lu", note: "Plus cher que le bracelet fait main à 5 € pour un produit proche, et texte centré sur des vertus non vérifiables : écarté sans fiche." },
      { url: CHAUSSETTES_MIF, label: "Destockplus : 1 126 paires de chaussettes homme « Made in France », 3 380 € HT (MAXLG)", result: "lu", note: "Lot entier, nom de domaine imprimé sous le pied : pas de fiche." },
      { url: ND_OEIL_HEMATITE, label: "Nature & Découvertes : bracelet homme œil de tigre et hématite 8 mm", result: "lu", note: "19,90 €, 18 cm, cordon élastique." },
      { url: ND_PIERRE_8MM, label: "Nature & Découvertes : bracelet élastique perles de pierre 8 mm (vendeur partenaire)", result: "lu", note: "14,95 €, quartz rose surtout." },
      { url: ND_CAURI, label: "Nature & Découvertes : bracelet jonc coquillage cauri", result: "lu", note: "139,90 €, argent 925 : pas comparable." },
      { url: GINGER_CHIPS, label: "Ginger Lily Beads : bracelet élastique chips d'aventurine", result: "lu", note: "4,16 € pièce, un rang, sans plomb, nickel ni cadmium selon la page." },
      { url: CULTURA_OEIL, label: "Cultura : bracelet œil de tigre 8 mm", result: "partiel", note: "Fiche lue, prix et vendeur absents du texte de la page." },
      { url: PRIMARK_COQUILLAGES, label: "Primark : lot de 5 bracelets d'amitié à coquillages (FR et BE)", result: "bloque", note: "Erreur du site sur les deux pages ce jour-là." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur Nature & Découvertes et Ginger Lily Beads, aucun n'étant le même produit.",
      "Aucun vendeur n'affiche de port pour une petite quantité : il est estimé à 6 € par colis en France, 8 € depuis l'Allemagne. Confiance faible : demandez un devis avant toute commande.",
      "HT ou TTC n'est pas précisé pour le bracelet fait main, le lot coquillage et les chaussettes : le coût de revient retient le prix + 20 % de TVA (hypothèse prudente). AKING et lyberta affichent HT : + 20 % aussi.",
      "Les annonces Destockplus ne sont pas datées : le stock a pu partir. Les notes des vendeurs vont de 2,6 à 3,6 sur 5.",
      "La nature des pierres et l'absence de nickel, plomb ou cadmium ne sont affirmées par aucun document : rien de cela ne doit apparaître dans une annonce sans preuve.",
      "Au 15/12/2026, aucune des PR de recherche #6 à #19 n'est fusionnée : ce lot part de main, qui ne contient que le lot du 30/11. Un conflit est attendu dans src/data/research/index.ts.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-aking",
      name: "AKING (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 5,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Lumes (08440), inscrit le 12/09/2009, note 3,6/5. Prix HT, minimum 5. Stock et port non affichés.",
    },
    {
      ref: "destockplus-wolfeye",
      name: "WolfEyeLegendsJewerly (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Auberchicourt (59), inscrit le 18/09/2023, note 2,6/5. Bracelets faits main. HT/TTC, minimum et port non affichés.",
    },
    {
      ref: "destockplus-vivelesbijoux",
      name: "Vivelesbijoux (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Saint-Gély-du-Fesc (34980), inscrit le 05/07/2012, note 2,9/5. Vente par lot de 12. HT/TTC et port non affichés.",
    },
    {
      ref: "destockplus-lyberta",
      name: "lyberta.distribution (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Eyliac (24330), inscrit le 29/01/2009, note 3,4/5. Prix HT, commande minimale 200 € HT.",
    },
    {
      ref: "destockplus-nipastock",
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
      notes: "Vendeur à Wiesbaden, inscrit le 05/09/2024, note 2,8/5. Minimum 100 paquets. HT/TTC et port non affichés.",
    },
  ],
  items: [
    {
      ref: "2026-12-15-bracelets-multirangs-chips-pierres",
      name: "Bracelet multi-rangs élastique en chips de pierres, coloris assortis",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "destockplus-aking",
      supplier_name: "AKING, Lumes (08) (Destockplus)",
      supplier_url: AKING,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 2,00 € HT ; max = + 20 % de TVA
      unit_price_min_cents: 200,
      unit_price_max_cents: 240,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 5,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Bracelets multi-rangs montés sur élastique, en chips de pierres selon l'annonce (aventurine, obsidienne noire, quartz rose, sea bamboo, turquoise), 2,00 € HT, minimum 5, référence AKBRAPF-07. Test proposé : 5 bracelets à 2,40 € TTC + port estimé 6 € = 18 €. Revient ≈ 3,60 € pièce.",
      characteristics: [
        { label: "Prix", value: "2,00 € HT (annonce)", status: "confirme" },
        { label: "Minimum", value: "5 pièces (annonce)", status: "confirme" },
        { label: "Montage", value: "Multi-rangs sur élastique (annonce)", status: "confirme" },
        { label: "Pierres", value: "Aventurine, obsidienne noire, quartz rose, sea bamboo, turquoise selon l'annonce ; nature non prouvée", status: "non_verifie" },
        { label: "Tour de poignet", value: "Non indiqué", status: "non_verifie" },
        { label: "Nombre de rangs", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "Stock non affiché ; annonce non datée.",
      competition: [
        {
          label: "Ginger Lily Beads : bracelet élastique chips d'aventurine, un rang",
          url: GINGER_CHIPS,
          price_cents: 416,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Un seul rang, boutique de perles : montre que le bracelet chips simple se vend bas.",
        },
        {
          label: "Nature & Découvertes : bracelet élastique perles de pierre 8 mm",
          url: ND_PIERRE_8MM,
          price_cents: 1495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Perles rondes et non chips : repère haut seulement.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 3,60 € pour 5. Vendus vers 8 €, le test rapporterait ≈ 40 € de chiffre d'affaires pour 18 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Petit cadeau de fin d'année, se groupe bien avec d'autres bijoux.",
        positioning: "Bracelet fantaisie neuf vers 8 €, au plancher de la fourchette visée ; le multi-rangs le distingue du bracelet chips simple à 4,16 €.",
        seasonality: "Toute l'année, avec un pic aux fêtes.",
        score: 3,
      },
      risks: [
        "Prix de revente bas : un bracelet chips simple coûte 4,16 € en boutique de perles. Si le multi-rangs ne se distingue pas sur photo, la vente à 8 € sera difficile.",
        "Coloris imposés peut-être : demandez si vous pouvez choisir les pierres.",
        STONE_RISK,
        JEWEL_RISK,
      ],
      sources: [
        { label: "Destockplus : bracelets chips de pierres AKING, 2 € HT", url: AKING, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Ginger Lily Beads : bracelet chips aventurine 4,16 €", url: GINGER_CHIPS, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : bracelet perles de pierre 8 mm, 14,95 €", url: ND_PIERRE_8MM, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 8 €, ou 2 pour 14 € : au-dessus du bracelet chips simple, loin sous les bracelets en perles rondes d'enseigne.",
        manual_price_cents: null,
      },
      listing: {
        title: "Bracelet multi-rangs élastique neuf, coloris [à préciser à réception]",
        description:
          "Bracelet multi-rangs monté sur élastique, neuf.\n\nArticle neuf, vendu par un professionnel.\n\nColoris : [à préciser selon l'article reçu]\nTour de poignet : [à mesurer à réception]\nNombre de rangs : [à compter à réception]\n\nPossibilité de lot avec d'autres bracelets. Envoi rapide.",
        features: ["Bracelet multi-rangs", "Monté sur élastique", "Neuf"],
        keywords: ["bracelet", "bracelet élastique", "bracelet multi rangs", "bijou fantaisie", "idée cadeau"],
        dimensions: null,
        included: ["1 bracelet"],
      },
      notes: "Demander au vendeur : stock par coloris, choix des pierres, tour de poignet, port pour 5 pièces, attestation nickel et plomb pour les apprêts métalliques s'il y en a.",
    },
    {
      ref: "2026-12-15-bracelet-perles-8mm-fait-main",
      name: "Bracelet élastique perles rondes 8 mm, fait main, 5 modèles",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "destockplus-wolfeye",
      supplier_name: "WolfEyeLegendsJewerly, Auberchicourt (59) (Destockplus)",
      supplier_url: WOLFEYE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 5,00 €, HT/TTC non précisé, « prix selon quantité » ; max = + 20 % de TVA
      unit_price_min_cents: 500,
      unit_price_max_cents: 600,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 3,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Bracelets de perles 8 mm faits main par le vendeur, pour femme ou homme, en quartz, hématite ou œil de tigre selon l'annonce, 5 modèles en stock, 5,00 € (HT ou TTC non précisé, prix selon quantité), quantité affichée 100. Test proposé : 3 bracelets à 6 € (TVA prudente) + port estimé 6 € = 24 €. Revient ≈ 8 € pièce.",
      characteristics: [
        { label: "Prix", value: "5,00 € (annonce), dégressif selon quantité", status: "confirme" },
        { label: "Perles", value: "8 mm (annonce)", status: "confirme" },
        { label: "Pierres", value: "Quartz, hématite, œil de tigre selon l'annonce ; nature non prouvée", status: "non_verifie" },
        { label: "Fabrication", value: "Faite main par le vendeur (annonce)", status: "non_verifie" },
        { label: "Tour de poignet", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "Quantité affichée : 100, 5 modèles ; annonce non datée.",
      competition: [
        {
          label: "Nature & Découvertes : bracelet homme œil de tigre et hématite, 8 mm",
          url: ND_OEIL_HEMATITE,
          price_cents: 1990,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même type de bracelet, autre fabricant et pierres annoncées : repère de prix.",
        },
        {
          label: "Nature & Découvertes : bracelet élastique perles de pierre 8 mm (vendeur partenaire)",
          url: ND_PIERRE_8MM,
          price_cents: 1495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 8 € pour 3. Vendus vers 12 €, le test rapporterait ≈ 36 € pour 24 € (estimation). Le prix dégressif annoncé peut améliorer la marge sur une deuxième commande.",
        demand: "Non mesurée : aucune donnée Vinted. Bracelet mixte, cadeau facile.",
        positioning: "Bracelet perles 8 mm neuf vers 12 €, sous les 14,95 € à 19,90 € relevés chez Nature & Découvertes.",
        seasonality: "Toute l'année, avec un pic aux fêtes.",
        score: 2,
      },
      risks: [
        "Marge mince : ≈ 4 € par bracelet avant frais de vente, et l'avantage sur Nature & Découvertes repose sur des pierres que vous ne pourrez pas nommer sans preuve.",
        "Vendeur récent (2023) et note 2,6/5 ; fabrication artisanale, régularité non garantie.",
        STONE_RISK,
        HT_RISK,
        MIN_RISK,
      ],
      sources: [
        { label: "Destockplus : bracelet perles 8 mm fait main, 5 €", url: WOLFEYE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : bracelet œil de tigre et hématite 19,90 €", url: ND_OEIL_HEMATITE, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : bracelet perles de pierre 8 mm 14,95 €", url: ND_PIERRE_8MM, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 12 € : sous les bracelets proches d'enseigne, car la nature des pierres ne peut pas être affichée.",
        manual_price_cents: null,
      },
      listing: {
        title: "Bracelet perles 8 mm élastique neuf, mixte",
        description:
          "Bracelet en perles rondes de 8 mm monté sur élastique, neuf, fait main.\n\nArticle neuf, vendu par un professionnel.\n\nColoris : [à préciser selon l'article reçu]\nTour de poignet : [à mesurer à réception]\n\nConvient homme ou femme. Envoi rapide.",
        features: ["Perles 8 mm", "Monté sur élastique", "Mixte", "Neuf"],
        keywords: ["bracelet perles", "bracelet homme", "bracelet femme", "bracelet élastique", "idée cadeau"],
        dimensions: null,
        included: ["1 bracelet"],
      },
      notes: "Demander au vendeur : prix pour 3 et pour 10, choix des modèles, tour de poignet, port, HT ou TTC, photos réelles.",
    },
    {
      ref: "2026-12-15-bracelets-coquillage-lot-12",
      name: "Lot de 12 bracelets élastiques coquillages, perles et breloques, 6 modèles",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "destockplus-vivelesbijoux",
      supplier_name: "Vivelesbijoux, Saint-Gély-du-Fesc (34) (Destockplus)",
      supplier_url: COQUILLAGE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 19,20 € le lot de 12 = 1,60 € pièce, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 160,
      unit_price_max_cents: 192,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de 12 bracelets coquillage, 6 modèles avec coquillages, perles et breloques, montés sur élastique, 19,20 € le lot (HT ou TTC non précisé), quantité affichée 18 lots. Le vendeur indique un prix de vente conseillé de 6,50 € à 8 € par bracelet. Test : 1 lot à 23,04 € (TVA prudente) + port estimé 6 € = 29,04 €. Revient ≈ 2,42 € pièce.",
      characteristics: [
        { label: "Prix", value: "19,20 € le lot de 12 (annonce)", status: "confirme" },
        { label: "Modèles", value: "6 modèles différents (annonce)", status: "confirme" },
        { label: "Montage", value: "Élastique, coquillages, perles et breloques (annonce)", status: "confirme" },
        { label: "Matière des perles et breloques", value: "Non indiquée", status: "non_verifie" },
        { label: "Prix de vente conseillé", value: "6,50 € à 8 € (annonce)", status: "confirme" },
      ],
      availability: "Quantité affichée : 18 lots ; annonce non datée.",
      competition: [
        {
          label: "Nature & Découvertes : bracelet jonc coquillage cauri, argent 925",
          url: ND_CAURI,
          price_cents: 13990,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Bijou en argent : aucun rapport de prix, montre seulement que le thème coquillage est vendu en enseigne.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 2,42 € pièce. Vendus 6,50 € pièce ou en lot de 2 pour 12 €, les 12 rapporteraient ≈ 72 € pour 29,04 € (estimation), mais lentement.",
        demand: "Non mesurée : aucune donnée Vinted. Bijou de plage, demande attendue au printemps et en été.",
        positioning: "Bracelet fantaisie à petit prix ; sous la fourchette de 8 € à l'unité, à vendre plutôt en lots de 2 ou 3.",
        seasonality: "Avril à août. Acheté en décembre, le stock dort 4 mois.",
        score: 2,
      },
      risks: [
        "Article d'été : acheter maintenant immobilise ≈ 29 € pendant des mois. À réserver pour mars si le budget le permet.",
        "Prix de vente conseillé de 6,50 € à 8 €, sous le plancher de 8 € visé : vendre en lots.",
        "Test à 29,04 €, juste sous le plafond de 30 € : le moindre surcoût de port le dépasse.",
        JEWEL_RISK,
        HT_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de 12 bracelets coquillage 19,20 €", url: COQUILLAGE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : bracelet jonc coquillage cauri 139,90 €", url: ND_CAURI, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre 6,50 € pièce ou 2 pour 12 €, en suivant le prix conseillé du vendeur ; aucun prix d'enseigne comparable n'a pu être lu (Primark en erreur).",
        manual_price_cents: null,
      },
      listing: {
        title: "Bracelet élastique coquillages et perles neuf",
        description:
          "Bracelet élastique orné de coquillages, perles et breloque, neuf.\n\nArticle neuf, vendu par un professionnel.\n\nModèle : [à préciser selon l'article reçu]\nTour de poignet : [à mesurer à réception]\n\nLot de 2 ou 3 possible. Envoi rapide.",
        features: ["Coquillages et perles", "Monté sur élastique", "Neuf"],
        keywords: ["bracelet coquillage", "bracelet été", "bracelet élastique", "bijou plage", "bijou fantaisie"],
        dimensions: null,
        included: ["1 bracelet"],
      },
      notes: "Demander au vendeur : port pour un lot, HT ou TTC, photos des 6 modèles, matière des breloques. À reconsidérer en mars plutôt qu'en décembre.",
    },
    {
      ref: "2026-12-15-bracelets-fimo-perles-lot-12",
      name: "Lot de 12 bracelets élastiques « Fimo Perles » à motif floral",
      category: "Bijoux fantaisie",
      verdict: "deconseille",
      supplier_ref: "destockplus-lyberta",
      supplier_name: "lyberta.distribution, Eyliac (24) (Destockplus)",
      supplier_url: FIMO,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 29,98 € HT le lot de 12 ≈ 2,50 € HT pièce ; max = + 20 % de TVA
      unit_price_min_cents: 250,
      unit_price_max_cents: 300,
      price_status: "consulte",
      price_observed_at: AT,
      // Commande minimale 200 € HT = 7 lots (209,86 € HT) = 84 bracelets
      moq: 84,
      test_quantity: 84,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de 12 bracelets à perles peintes à motif floral, anneaux argentés entre les perles, élastiques, diamètre ≈ 5 à 6 cm, 29,98 € HT le lot. Toute commande commence à 200 € HT, soit 7 lots (84 bracelets) : ≈ 252 € TTC + port estimé 6 € = ≈ 258 €, huit fois le plafond de test.",
      characteristics: [
        { label: "Prix", value: "29,98 € HT le lot de 12 (annonce)", status: "confirme" },
        { label: "Commande minimale", value: "200 € HT (annonce)", status: "confirme" },
        { label: "Diamètre", value: "≈ 5 à 6 cm (annonce)", status: "confirme" },
        { label: "Matière", value: "Non indiquée (seulement « Fimo Perles » dans le titre)", status: "non_verifie" },
        { label: "Public", value: "« Dames de 3 à 99 ans » : inclut les enfants", status: "confirme" },
      ],
      availability: "1 lot affiché ; catalogue de 1 500 articles sur demande.",
      competition: [],
      analysis: {
        potential: "Nul pour un test : commande minimale de 200 € HT, deux fois le budget marchandise.",
        demand: "Non mesurée.",
        positioning: "Sans objet.",
        seasonality: "Printemps et été.",
        score: 1,
      },
      risks: [
        "Commande minimale de 200 € HT : hors budget.",
        "Le vendeur vise aussi les enfants (« de 3 à 99 ans ») : un bijou pour enfant relève de règles plus strictes (petites pièces, métaux). Produit pour enfants exclu par les règles du projet.",
        "Matière non indiquée.",
      ],
      sources: [
        { label: "Destockplus : lot de 12 bracelets Fimo Perles 29,98 € HT", url: FIMO, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : minimum 200 € HT et public enfant possible.",
    },
    {
      ref: "2026-12-15-chaussettes-hiver-paquets-nipa",
      name: "Paquets de 2 à 4 paires de chaussettes d'hiver, homme et femme, assortis",
      category: "Chaussettes",
      verdict: "deconseille",
      supplier_ref: "destockplus-nipastock",
      supplier_name: "Nipa Stock GmbH, Wiesbaden (Allemagne) (Destockplus)",
      supplier_url: NIPA,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 1,95 € le paquet, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 195,
      unit_price_max_cents: 234,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 100,
      test_quantity: 100,
      inbound_shipping_cents: 800,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Chaussettes neuves en emballage d'origine, catégorie A, homme et femme, 2 à 4 paires par paquet, surtout des modèles d'hiver, couleurs, styles et tailles variés, sans marque indiquée. 1,95 € le paquet (HT ou TTC non précisé), minimum 100 paquets, 2 000 en stock. Achat minimal : 100 x 2,34 € + port estimé 8 € = 242 €, hors budget.",
      characteristics: [
        { label: "Prix", value: "1,95 € le paquet (annonce)", status: "confirme" },
        { label: "Minimum", value: "100 paquets (annonce)", status: "confirme" },
        { label: "Contenu", value: "2 à 4 paires par paquet (annonce)", status: "confirme" },
        { label: "Matière", value: "Non indiquée", status: "non_verifie" },
        { label: "Tailles et marques", value: "Variées, non détaillées", status: "non_verifie" },
      ],
      availability: "2 000 paquets affichés.",
      competition: [],
      analysis: {
        potential: "Bon par paire (≈ 0,60 € à 1,20 € la paire), mais l'achat minimal de ≈ 242 € dépasse le budget marchandise total.",
        demand: "Non mesurée. Chaussettes d'hiver en saison.",
        positioning: "Sans objet tant que le minimum ne baisse pas.",
        seasonality: "Octobre à février.",
        score: 1,
      },
      risks: [
        "Minimum 100 paquets, ≈ 242 € : plus du double du budget marchandise.",
        "Contenu, tailles et matières inconnus avant réception.",
        "Achat dans un autre pays de l'UE : régime de TVA à confirmer avec le vendeur.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : chaussettes d'hiver Nipa Stock, 1,95 € le paquet", url: NIPA, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : minimum de 100 paquets. Piste seulement pour une commande groupée plus tard.",
    },
  ],
};
