import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 13/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 12/12 : annonces Destockplus vendues depuis la France
 * (pas de douane), trouvées par recherche web « destockplus lot … ».
 * Nouveaux rayons : linge de maison (plaid, tablier), accessoires de salle de bain,
 * rangement à bijoux, écharpe-col en grosse maille.
 */
const AT = "2026-12-13T05:30:00.000Z";

const TEXTILE_RISK =
  "Textile ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : le coût de revient retient donc le prix + 20 % de TVA. À demander au vendeur avant de commander.";

const MIN_RISK =
  "Le vendeur n'affiche ni minimum de commande ni port pour une petite quantité : le test suppose qu'il accepte de vendre quelques pièces. Demandez un devis avant de payer.";

const ECHARPE_COL = "https://www.destockplus.com/acheter/c-610697-echarpe-col-grosse-maille-3-50.html";
const PLAID_PARME = "https://www.destockplus.com/acheter/c-828153-plaid-polaire-a-franges-parme-125.html";
const PLAID_FOURRURE = "https://www.destockplus.com/acheter/c-828197-plaid-fourrure-raye-extra-doux.html";
const COUVERTURE_220 = "https://www.destockplus.com/acheter/c-828215-couverture-polaire-microfibre-220.html";
const PLAID_LOT_350 = "https://www.destockplus.com/acheter/c-865938-lot-de-plaid.html";
const TABLIER_CHATS = "https://www.destockplus.com/acheter/c-828404-tablier-de-cuisine-avec-motifs.html";
const WENKO = "https://www.destockplus.com/acheter/c-831101-porte-seche-cheveux-wenko-vacuum.html";
const EASYDISTRI = "https://www.destockplus.com/boutique-grossiste-easydistri.html";
const BOITES_BOIS = "https://www.destockplus.com/acheter/c-528569-lot-de-12-boites-a-bijoux-colorees.html";
const BOITES_TOB = "https://www.destockplus.com/acheter/c-972266-destockage-boites-a-bijoux-tripartites.html";
const ORGA_BIJOUX = "https://www.destockplus.com/acheter/c-825738-organisateur-de-bijoux-boite-a.html";
const SACS_9 = "https://www.destockplus.com/acheter/c-923018-lot-de-9-sacs-a-main-femme-synthetiques.html";
const GANTS_TOILETTE = "https://www.destockplus.com/acheter/c-828328-2-gants-de-toilette-brodes-douceur.html";
const CUBES = "https://www.destockplus.com/acheter/c-864988-cubes-de-rangement.html";
const CA_SNOODS = "https://www.c-and-a.com/fr/fr/shop/tendance-snoods";
const LECLERC_PLAID = "https://www.e.leclerc/fp/plaid-polaire-gris-125-x-150-cm-3560238476154";
const AUCHAN_TABLIER = "https://www.auchan.fr/douceur-d-interieur-tablier-de-cuisine-imprime-chef-84cm-bleu/pr-83bcac13-bb99-4616-9f98-db986df2165b";
const GAMMA_WENKO = "https://www.gamma.be/fr/assortiment/porte-seche-cheveux-milazzo-vacuumloc/p/B546455";
const ND_BOITE = "https://www.natureetdecouvertes.com/bijoux/accessoires/rangements-porte-bijoux/boite-a-bijoux-de-voyage-etoiles-71154660";

export const BATCH_2026_12_13: ResearchBatch = {
  run: {
    ref: "2026-12-13-planifie",
    title: "Recherche planifiée : écharpe-col grosse maille, plaid polaire, tablier, porte sèche-cheveux, boîtes à bijoux",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-13T05:15:00.000Z",
    finished_at: "2026-12-13T05:55:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : annonces Destockplus vendues depuis la France (pas de douane). Pistes étudiées : écharpe-col grosse maille (Cabestany), plaid polaire 125 x 150 cm, tablier de cuisine à motifs chats et porte sèche-cheveux Wenko (EasyDistri, Torcy, prix à la pièce affichés HT), lot de 12 boîtes à bijoux en bois (Eyliac). Écartés sans fiche : lot de 9 sacs à main (35 €, au-dessus du plafond), gants de toilette par 2 (revente sous 8 €), cubes de rangement (100 €), boîtes à bijoux Touch of Beauty (aucun prix), organisateur à bijoux transparent (fragile), lot de 350 plaids (ni matière ni coloris).",
    summary:
      "5 produits étudiés, 1 à tester (faible), 4 déconseillés. Seul candidat : l'écharpe-col en grosse maille acrylique à 3,50 €, ≈ 27 € pour un test de 5 avec TVA prudente et port estimé, soit ≈ 5,40 € de revient, à revendre vers 8 € ; marge mince, car C&A affiche des tours de cou en maille dès 5,99 €. Déconseillés : le plaid polaire 125 x 150 cm (revient ≈ 8,90 € alors que Leclerc vend un plaid polaire de même taille 6,99 €), le tablier à motifs chats (revient ≈ 11,42 € contre 8,99 € pour un tablier coton chez Auchan), le porte sèche-cheveux Wenko (modèle inconnu, revient ≈ 12,36 € contre 13,99 € pour un modèle Wenko en magasin) et le lot de 12 boîtes à bijoux en bois (minimum de commande 200 €). Constat : les prix à la pièce d'EasyDistri sont proches des prix de détail des enseignes ; ce vendeur ne convient pas à la revente.",
    sources_checked: [
      { url: ECHARPE_COL, label: "Destockplus : écharpe-col grosse maille 3,50 € (grossiste-en-accessoire)", result: "lu" },
      { url: PLAID_PARME, label: "Destockplus : plaid polaire à franges parme 125 x 150 cm (EasyDistri)", result: "lu" },
      { url: PLAID_FOURRURE, label: "Destockplus : plaid fourrure rayé 120 x 160 cm (EasyDistri)", result: "lu", note: "10,46 € HT : trop cher pour un test, pas de fiche." },
      { url: COUVERTURE_220, label: "Destockplus : couverture polaire microfibre 220 x 240 cm (EasyDistri)", result: "lu", note: "19,72 € HT, trop lourde et trop chère : pas de fiche." },
      { url: PLAID_LOT_350, label: "Destockplus : lot de 350 plaids 1,50 x 2,00 m (polyes)", result: "lu", note: "4 €, ni matière ni coloris, vendeur noté 2,1/5 : écarté sans fiche." },
      { url: TABLIER_CHATS, label: "Destockplus : tablier de cuisine à motifs chats (EasyDistri)", result: "lu" },
      { url: WENKO, label: "Destockplus : porte sèche-cheveux Wenko Vacuum-Loc (EasyDistri)", result: "lu" },
      { url: EASYDISTRI, label: "Destockplus : vitrine EasyDistri (8 048 annonces, 30 lues)", result: "partiel", note: "Prix HT affichés ; minimum, franco et port non affichés." },
      { url: BOITES_BOIS, label: "Destockplus : lot de 12 boîtes à bijoux colorées (lyberta.distribution)", result: "lu" },
      { url: BOITES_TOB, label: "Destockplus : boîtes à bijoux Touch of Beauty, 1 044 pièces (IHDESTOCK)", result: "lu", note: "Aucun prix affiché : écarté sans fiche." },
      { url: ORGA_BIJOUX, label: "Destockplus : organisateur de bijoux transparent 2 niveaux Interdesign (EasyDistri)", result: "partiel", note: "10,52 € HT, description tronquée, boîte transparente jugée fragile : pas de fiche." },
      { url: SACS_9, label: "Destockplus : lot de 9 sacs à main synthétiques (maxiloisirs)", result: "lu", note: "35 € le lot, au-dessus du plafond de 30 € avant port : pas de fiche." },
      { url: GANTS_TOILETTE, label: "Destockplus : 2 gants de toilette brodés (EasyDistri)", result: "lu", note: "1,22 € HT ; revente probable sous 8 € : pas de fiche." },
      { url: CUBES, label: "Destockplus : lot de 14 cubes de rangement (Mouira)", result: "lu", note: "100 € : pas de fiche." },
      { url: CA_SNOODS, label: "C&A France : snoods et tours de cou", result: "lu", note: "Tour de cou en maille 5,99 €, finition côtelée 7,99 € ; aucun en grosse maille." },
      { url: LECLERC_PLAID, label: "E.Leclerc : plaid polaire gris 125 x 150 cm Atmosphera", result: "lu" },
      { url: AUCHAN_TABLIER, label: "Auchan : tablier de cuisine imprimé chef 84 cm", result: "lu" },
      { url: GAMMA_WENKO, label: "Gamma Belgique : porte sèche-cheveux Milazzo Vacuum-Loc", result: "lu", note: "13,99 €, indiqué « plus disponible »." },
      { url: ND_BOITE, label: "Nature & Découvertes : boîte à bijoux de voyage étoiles", result: "partiel", note: "24,95 €, page servie dans une copie du 12/12/2026." },
      { url: "https://www.primark.com/fr-fr/p/snood-multiposition-en-maille-fine-noir-991063798804", label: "Primark France : snood multiposition maille fine", result: "bloque", note: "Erreur du site à la lecture." },
      { url: "https://www.bricozor.com/wenko-vacuum-loc-hair-dryer-holder-quadro-fixing-without-drilling.html", label: "Bricozor : porte sèche-cheveux Wenko Quadro", result: "bloque", note: "Erreur du site à la lecture." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur C&A, Leclerc, Auchan, Gamma et Nature & Découvertes, aucun n'étant le même produit.",
      "Aucun vendeur n'affiche de port pour une petite quantité : il est estimé à 6 € par colis (8 € pour 3 plaids). Confiance faible : demandez un devis avant toute commande.",
      "EasyDistri affiche ses prix HT ; l'annonce de l'écharpe-col ne le précise pas : le coût de revient retient partout le prix + 20 % de TVA (hypothèse prudente).",
      "Les annonces Destockplus ne sont pas datées : le stock a pu partir. Les notes des vendeurs vont de 2,1 à 3,4 sur 5.",
      "Le seul produit à tester a une marge mince (≈ 2,60 € par pièce à 8 €) : ne le commandez que si le vendeur confirme la vente au détail et un port bas.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-grossiste-en-accessoire",
      name: "grossiste-en-accessoire (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Cabestany (66330), inscrit le 26/10/2014, note 2,8/5 (annonce 2,9/5). Port, minimum et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-easydistri",
      name: "EasyDistri (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Torcy (77200), inscrit le 28/01/2017, note 2,8/5, 8 048 annonces. Prix à la pièce affichés HT (TVA 20 % en sus). Minimum, franco et port non affichés. Prix proches du détail : peu adapté à la revente.",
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
      notes: "Vendeur à Eyliac (24330), inscrit le 29/01/2009, note 3,4/5. Commande minimale 200 € (annonce).",
    },
  ],
  items: [
    {
      ref: "2026-12-13-echarpe-col-grosse-maille",
      name: "Écharpe-col (snood) en grosse maille, effet légèrement pailleté",
      category: "Écharpes et foulards",
      verdict: "a_tester",
      supplier_ref: "destockplus-grossiste-en-accessoire",
      supplier_name: "grossiste-en-accessoire, Cabestany (66) (Destockplus)",
      supplier_url: ECHARPE_COL,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 3,50 €, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 350,
      unit_price_max_cents: 420,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Écharpe-col fermée en grosse maille, diamètre 124 cm selon l'annonce, 100 % acrylique selon l'annonce, léger effet pailleté, coloris bleu marine-gris, gris-blanc, marron-blanc, noir-gris, bleu denim-turquoise et rose-gris. 3,50 € (HT ou TTC non précisé), quantité non affichée. Test proposé : 5 pièces à 4,20 € (TVA prudente) + port estimé 6 € = 27 €. Revient ≈ 5,40 € pièce.",
      characteristics: [
        { label: "Prix", value: "3,50 € (annonce)", status: "confirme" },
        { label: "Forme", value: "Écharpe-col fermée (snood), grosse maille (annonce)", status: "confirme" },
        { label: "Diamètre", value: "124 cm (annonce)", status: "confirme" },
        { label: "Coloris", value: "Bleu marine-gris, gris-blanc, marron-blanc, noir-gris, bleu denim-turquoise, rose-gris (annonce)", status: "confirme" },
        { label: "Composition", value: "« 100 % acrylique » selon l'annonce, étiquette non vue", status: "non_verifie" },
        { label: "Stock", value: "Non affiché", status: "non_verifie" },
      ],
      availability: "Quantité non affichée ; annonce non datée.",
      competition: [
        {
          label: "C&A France : tour de cou en maille",
          url: CA_SNOODS,
          price_cents: 599,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Tour de cou en maille d'enseigne, grosseur de maille et taille non précisées : prix plancher du marché, pas le même produit.",
        },
        {
          label: "C&A France : tour de cou, finition côtelée",
          url: CA_SNOODS,
          price_cents: 799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Autre maille ; repère de prix seulement.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 5,40 € pièce pour 5. Vendue vers 8 €, le test rapporterait ≈ 40 € de chiffre d'affaires pour 27 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Accessoire d'hiver, idée cadeau en décembre.",
        positioning: "Snood grosse maille neuf sans marque vers 8 €, au niveau des tours de cou C&A (5,99 à 7,99 €) : l'argument est la grosse maille, que C&A n'affiche pas.",
        seasonality: "Novembre à février ; à écouler avant la fin de l'hiver.",
        score: 2,
      },
      risks: [
        "Marge mince : C&A vend des tours de cou en maille dès 5,99 €. Au-dessus de 8 €, la vente risque de traîner.",
        "Saison courte : un test commandé mi-décembre arrive pour la fin de la haute saison.",
        "Qualité de l'acrylique inconnue (boulochage) : vérifiez à réception avant de mettre en ligne.",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : écharpe-col grosse maille 3,50 €", url: ECHARPE_COL, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "C&A France : snoods et tours de cou, dès 4,99 €", url: CA_SNOODS, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 8 € : au niveau des tours de cou d'enseigne, puisque composition et qualité ne sont pas confirmées.",
        manual_price_cents: null,
      },
      listing: {
        title: "Snood écharpe-col grosse maille, neuf",
        description:
          "Écharpe-col fermée (snood) en grosse maille, avec un léger effet brillant. Se porte simple ou doublée autour du cou.\n\nArticle neuf, vendu par un professionnel.\n\nDiamètre : [à mesurer à réception]\nMatière : [à vérifier sur l'étiquette à réception]\nColoris : [à préciser selon l'article reçu]\n\nEnvoi rapide.",
        features: ["Grosse maille", "Forme col fermé", "Léger effet brillant"],
        keywords: ["snood", "écharpe col", "tour de cou", "écharpe hiver", "grosse maille"],
        dimensions: null,
        included: ["1 écharpe-col"],
      },
      notes: "Demander au vendeur : vente de 5 pièces, port, HT ou TTC, stock par coloris et photo réelle.",
    },
    {
      ref: "2026-12-13-plaid-polaire-franges-125x150",
      name: "Plaid polaire à franges 125 x 150 cm, parme",
      category: "Linge de maison",
      verdict: "deconseille",
      supplier_ref: "destockplus-easydistri",
      supplier_name: "EasyDistri, Torcy (77) (Destockplus)",
      supplier_url: PLAID_PARME,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 5,19 € HT ; max = + 20 % de TVA
      unit_price_min_cents: 519,
      unit_price_max_cents: 623,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 3,
      inbound_shipping_cents: 800,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Plaid polaire à franges 125 x 150 cm, coloris parme, 5,19 € HT (≈ 6,23 € TTC). Matière, grammage et stock non indiqués. Test de 3 : 18,69 € + port estimé 8 € = 26,69 €, soit ≈ 8,90 € pièce, plus cher que le plaid polaire de même taille vendu 6,99 € chez Leclerc.",
      characteristics: [
        { label: "Prix", value: "5,19 € HT (annonce)", status: "confirme" },
        { label: "Dimensions", value: "125 x 150 cm (annonce)", status: "confirme" },
        { label: "Coloris", value: "Parme (annonce)", status: "confirme" },
        { label: "Matière et grammage", value: "Non indiqués (« polaire » dans le titre)", status: "non_verifie" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "E.Leclerc : plaid polaire gris 125 x 150 cm Atmosphera",
          url: LECLERC_PLAID,
          price_cents: 699,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même format et même type, polyester, en promotion (9,99 € barré) ; autre fabricant.",
        },
      ],
      analysis: {
        potential: "Nul : le revient (≈ 8,90 €) dépasse le prix d'un plaid équivalent en hypermarché (6,99 €).",
        demand: "Non mesurée.",
        positioning: "Aucun positionnement rentable possible.",
        seasonality: "Automne-hiver.",
        score: 1,
      },
      risks: [
        "Revient supérieur au prix de détail d'un produit équivalent en grande surface.",
        "Article volumineux : port d'achat et d'envoi plus chers que pour un accessoire.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : plaid polaire à franges parme 125 x 150 cm", url: PLAID_PARME, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "E.Leclerc : plaid polaire 125 x 150 cm à 6,99 €", url: LECLERC_PLAID, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : revient au-dessus du prix de détail en hypermarché.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-13-tablier-cuisine-motifs-chats",
      name: "Tablier de cuisine rayé à motifs chats",
      category: "Linge de maison",
      verdict: "deconseille",
      supplier_ref: "destockplus-easydistri",
      supplier_name: "EasyDistri, Torcy (77) (Destockplus)",
      supplier_url: TABLIER_CHATS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 7,02 € HT ; max = + 20 % de TVA
      unit_price_min_cents: 702,
      unit_price_max_cents: 842,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 2,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Tablier de cuisine rayé à motifs chats, 90 x 70 cm selon l'annonce, 7,02 € HT (≈ 8,42 € TTC). Matière non lisible sur la page. Test de 2 : 16,84 € + port estimé 6 € = 22,84 €, soit ≈ 11,42 € pièce, au-dessus d'un tablier coton à 8,99 € chez Auchan.",
      characteristics: [
        { label: "Prix", value: "7,02 € HT (annonce)", status: "confirme" },
        { label: "Dimensions", value: "90 x 70 cm (annonce)", status: "confirme" },
        { label: "Motif", value: "Rayé, motifs chats (annonce)", status: "confirme" },
        { label: "Matière", value: "Champ tronqué sur la page", status: "non_verifie" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "Auchan : tablier de cuisine imprimé chef 84 cm, Douceur d'Intérieur",
          url: AUCHAN_TABLIER,
          price_cents: 899,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Tablier 100 % coton, autre motif, en promotion (10,99 € barré).",
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 11,42 € pour un article vendu 8,99 à 10,99 € en hypermarché.",
        demand: "Non mesurée. Le motif chat peut plaire, mais pas assez pour couvrir l'écart de prix.",
        positioning: "Aucun positionnement rentable possible.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: ["Revient supérieur au prix de détail d'un tablier équivalent en grande surface.", TEXTILE_RISK],
      sources: [
        { label: "Destockplus : tablier de cuisine à motifs chats", url: TABLIER_CHATS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Auchan : tablier de cuisine imprimé à 8,99 €", url: AUCHAN_TABLIER, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : revient au-dessus du prix de détail en hypermarché.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-13-porte-seche-cheveux-wenko",
      name: "Porte sèche-cheveux sans perçage Wenko Vacuum-Loc (modèle non précisé)",
      category: "Salle de bain",
      verdict: "deconseille",
      supplier_ref: "destockplus-easydistri",
      supplier_name: "EasyDistri, Torcy (77) (Destockplus)",
      supplier_url: WENKO,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 7,80 € HT ; max = + 20 % de TVA
      unit_price_min_cents: 780,
      unit_price_max_cents: 936,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 2,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Porte sèche-cheveux Wenko à fixation Vacuum-Loc sans perçage, 7,80 € HT (≈ 9,36 € TTC). Modèle, dimensions, matière et EAN non indiqués. Test de 2 : 18,72 € + port estimé 6 € = 24,72 €, soit ≈ 12,36 € pièce, presque le prix d'un modèle Wenko Vacuum-Loc en magasin (13,99 €).",
      characteristics: [
        { label: "Prix", value: "7,80 € HT (annonce)", status: "confirme" },
        { label: "Fixation", value: "Vacuum-Loc, sans perçage (annonce)", status: "confirme" },
        { label: "Modèle et EAN", value: "Non indiqués", status: "non_verifie" },
        { label: "Dimensions et matière", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "Gamma Belgique : porte sèche-cheveux Milazzo Vacuum-Loc (Wenko)",
          url: GAMMA_WENKO,
          price_cents: 1399,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même gamme Wenko mais modèle peut-être différent ; indiqué « plus disponible ».",
        },
      ],
      analysis: {
        potential: "Quasi nul : ≈ 1,60 € d'écart avec un prix magasin, avant le port de vente et le risque de casse de la ventouse.",
        demand: "Non mesurée. Petit équipement de salle de bain, peu recherché en seconde main.",
        positioning: "Aucun positionnement rentable possible.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: [
        "Revient trop proche du prix de détail de la marque.",
        "Modèle inconnu : impossible de rédiger une annonce exacte sans l'avoir en main.",
        "Article de marque : n'utilisez le nom Wenko que s'il figure sur le produit et l'emballage reçus.",
      ],
      sources: [
        { label: "Destockplus : porte sèche-cheveux Wenko Vacuum-Loc", url: WENKO, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Gamma Belgique : porte sèche-cheveux Milazzo Vacuum-Loc à 13,99 €", url: GAMMA_WENKO, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : marge quasi nulle face au prix de détail.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-13-boites-bijoux-bois-lot-12",
      name: "Lot de 12 petites boîtes à bijoux en bois colorées",
      category: "Rangement et déco",
      verdict: "deconseille",
      supplier_ref: "destockplus-lyberta",
      supplier_name: "lyberta.distribution, Eyliac (24) (Destockplus)",
      supplier_url: BOITES_BOIS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 39,00 € HT le lot de 12 ; max = + 20 % de TVA ; commande minimale 200 €
      unit_price_min_cents: 3900,
      unit_price_max_cents: 4680,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 1,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Lot de 12 boîtes à bijoux en bois colorées, environ 5,5 x 4 x 4 cm, fermoir à cliquet, 39 € HT le lot (≈ 3,90 € TTC la boîte). Toute commande chez ce vendeur commence à 200 €, port non indiqué.",
      characteristics: [
        { label: "Prix", value: "39,00 € HT le lot de 12 (annonce)", status: "confirme" },
        { label: "Commande minimale", value: "200 € (annonce)", status: "confirme" },
        { label: "Dimensions", value: "Environ 5,5 x 4 x 4 cm (annonce)", status: "confirme" },
        { label: "Matière", value: "Bois (annonce)", status: "non_verifie" },
        { label: "Coloris", value: "« Colorées », sans détail", status: "non_verifie" },
      ],
      availability: "1 lot affiché.",
      competition: [
        {
          label: "Nature & Découvertes : boîte à bijoux de voyage étoiles",
          url: ND_BOITE,
          price_cents: 2495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Boîte de voyage en velours 17 x 15 cm, beaucoup plus grande : sans rapport de prix avec une boîte de 5 cm.",
        },
      ],
      analysis: {
        potential: "Nul pour ce budget : le minimum de commande (200 €) est le double du budget total.",
        demand: "Non mesurée. Très petites boîtes, revente probable sous 8 € à l'unité.",
        positioning: "À revoir seulement si le vendeur supprime le minimum de 200 €.",
        seasonality: "Toute l'année, pic à Noël.",
        score: 1,
      },
      risks: [
        "Commande minimale de 200 €, au-dessus du budget total de 100 €.",
        "Boîte de 5,5 cm : prix de revente unitaire probablement sous la fourchette de 8 à 25 €.",
      ],
      sources: [
        { label: "Destockplus : lot de 12 boîtes à bijoux colorées", url: BOITES_BOIS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : boîte à bijoux de voyage à 24,95 €", url: ND_BOITE, kind: "concurrence", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : commande minimale de 200 €.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
