import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 16/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Nouveau rayon : pochettes de costume et mouchoirs en tissu. Destockplus renvoyait une erreur
 * serveur sur toutes les annonces ce jour-là : retour aux listes Alibaba (french.alibaba.com/g/),
 * prix affichés en euros, avec commande minimum.
 */
const AT = "2026-12-16T05:40:00.000Z";

/** Port entrant depuis la Chine ou l'Inde, non affiché : même estimation que les lots précédents. */
const PORT = 1500;
/** Droit forfaitaire 3 € + frais de traitement 2 € par catégorie d'article et par colis. */
const DROIT_ET_FRAIS = 500;
/** Douane du colis : droit et frais + TVA à l'importation 20 % sur (marchandise + port), arrondie au centime. */
const douane = (unitCents: number, qty: number) => DROIT_ET_FRAIS + Math.round((unitCents * qty + PORT) * 0.2);

const IMPORT_RISK =
  "Colis hors UE : TVA à l'importation 20 % (non récupérable en franchise de TVA) + 3 € de droit et 2 € de frais par catégorie d'article et par colis, comptés dans la douane. Le régime exact d'un achat professionnel sur Alibaba reste à confirmer à la commande.";

const PORT_RISK =
  "Port entrant non affiché sur la liste Alibaba : estimé à 15 €. C'est lui qui fait l'essentiel du coût d'un petit test ; demandez le port réel avant de payer.";

const TEXTILE_RISK =
  "Accessoire textile : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume. Ne mentionnez la matière que si l'étiquette la confirme.";

const LIST_NOTE =
  "La liste Alibaba ne donne pas de lien par offre : retrouvez l'offre par son titre et son fournisseur sur la page.";

const HANKI = "https://french.alibaba.com/g/hanki.html";
const ACCIO_POCHETTES = "https://fr.accio.com/supplier/silk-pocket-square-supplier";
const TOUSLESPRIX = "https://www.touslesprix.com/achat,mouchoirs-en-tissu.html";
const GREENWEEZ = "https://www.greenweez.com/categorie/mouchoirs-en-tissu";
const CT_COTON = "https://www.charlestyrwhitt.com/fr/pochette-de-costume-en-coton---blanc/TIP0322WHT.html";
const CT_LISTE = "https://www.charlestyrwhitt.com/fr/accessoires-homme/pochettes-costume/";
const LAREDOUTE_POCHETTES = "https://www.laredoute.fr/ppdp/prod-500367012.aspx";
const GL_POTWILL = "https://www.galerieslafayette.com/p/pochette+de+costume+potwill+-galeries+lafayette/15498811/356";
const BRICOMARCHE = "https://www.bricomarche.com/p/mouchoirsx6/3040695810154";
const AB_SHOWROOM = "https://alibaba.com/showroom/suit-pocket-handkerchief.html";
const AB_SHOWROOM_SMALL = "https://alibaba.com/showroom/small-handkerchiefs.html";
const AB_TIE_SQUARE = "https://www.alibaba.com/tie-square-suppliers.html";
const DSP_PEIGNE = "https://www.destockplus.com/acheter/c-327036-lot-peigne-de-poche.html";
const DSP_COFFRETS = "https://www.destockplus.com/acheter/c-308908-coffrets-cadeaux-complet-accessoires.html";
const DSP_COFFRETS_CRAVATE = "https://www.destockplus.com/acheter/c-600578-lot-de-50-coffrets-cravate-pascal.html";
const DSP_ACC_SAC = "https://www.destockplus.com/acheter/c-543527-accessoires-sac-a-main-lot-de-10.html";
const ACCIO_BROCHES = "https://fr.accio.com/plp/broche-%C3%A9maill%C3%A9e";

export const BATCH_2026_12_16: ResearchBatch = {
  run: {
    ref: "2026-12-16-planifie",
    title: "Recherche planifiée : pochettes de costume et mouchoirs en tissu",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-16T05:32:00.000Z",
    finished_at: "2026-12-16T06:15:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port, TVA et douane compris). Nouveau rayon : pochettes de costume et mouchoirs en tissu. Destockplus étant en erreur ce jour-là, la source fournisseur est la liste Alibaba « hanki » (prix en euros et commande minimum affichés). Pistes étudiées : pochette de costume à motifs (Shengzhou Muyang, minimum 1), pochette de costume blanche (Shengzhou Haoshuai, minimum 10), mouchoirs coton à rayures (INSIGNIA LABS, Inde, minimum 12), mouchoirs brodés à bord festonné (Xu Zhou Fanni, minimum 12). Écartés sans fiche : foulard coton blanc 40 × 40 cm (Yiwu Sendpinzhong, minimum 60, 27,61 € de marchandise seule), pochette satin unie (Yiwu Chenran, 1,13 €, minimum 10, ≈ 36,56 € de test), mouchoirs imprimés 3 plis (papier, minimum 500 sacs).",
    summary:
      "4 produits étudiés, 1 à tester, 3 déconseillés. Seul candidat : la pochette de costume à motifs de Shengzhou Muyang à 0,57 € (minimum 1 pièce), soit 29,96 € pour un test de 10 avec port estimé, TVA et douane, ≈ 3 € de revient, à revendre vers 8 €. Piste faible : matière et taille non affichées, et des pochettes satin se vendent 3,40 € sur Joom. Déconseillés : la pochette blanche coton (30,92 € de test, au-dessus du plafond), les mouchoirs à rayures (≈ 13,23 € de revient pour 6 contre 12,99 € neufs chez Blancheporte) et les mouchoirs brodés (≈ 2,43 € de revient contre 13,99 € les 10 sur AliExpress, prix lu via Touslesprix). Constat inchangé : sur un petit colis hors UE, le port estimé et la douane font plus de 70 % du coût du test.",
    sources_checked: [
      { url: HANKI, label: "Alibaba (french.alibaba.com/g/hanki) : 12 offres de mouchoirs et pochettes, prix en €, commande minimum, notes", result: "lu" },
      { url: ACCIO_POCHETTES, label: "Accio : fournisseurs de pochettes de costume (offres Alibaba, prix en $US)", result: "partiel", note: "Prix et notes lus, sans commande minimum ni lien par offre. Sert à recouper Shengzhou Haoshuai et Xu Zhou Fanni." },
      { url: TOUSLESPRIX, label: "Touslesprix : mouchoirs en tissu, page 1 sur 4 (Blancheporte, Joom, AliExpress, Alterosac)", result: "lu" },
      { url: GREENWEEZ, label: "Greenweez : mouchoirs en tissu (Alterosac, INGA, Libellule Fabrique)", result: "lu" },
      { url: CT_COTON, label: "Charles Tyrwhitt : pochette de costume en coton blanc, 32 × 32 cm", result: "lu", note: "14,95 €, en rupture momentanée." },
      { url: CT_LISTE, label: "Charles Tyrwhitt : liste des pochettes de costume", result: "lu", note: "Pochettes en soie à 29,95 €." },
      { url: LAREDOUTE_POCHETTES, label: "La Redoute : pochettes de costume Galeries Lafayette", result: "lu", note: "Soie ou laine, 29,99 € à 34,99 €." },
      { url: GL_POTWILL, label: "Galeries Lafayette : pochette de costume Potwill, 100 % polyester", result: "partiel", note: "Épuisée, prix absent de la page." },
      { url: BRICOMARCHE, label: "Bricomarché : mouchoirs en tissu lot de 6 Stylecoutu", result: "partiel", note: "Prix non affiché (modèle de page non rempli)." },
      { url: AB_SHOWROOM, label: "Alibaba showroom : suit pocket handkerchief", result: "partiel", note: "Copie en cache sans aucune offre, seulement un texte générique." },
      { url: AB_SHOWROOM_SMALL, label: "Alibaba showroom : small handkerchiefs", result: "bloque", note: "Page vide." },
      { url: AB_TIE_SQUARE, label: "Alibaba : tie square suppliers", result: "bloque", note: "Page d'erreur 404." },
      { url: DSP_PEIGNE, label: "Destockplus : lot de peignes de poche", result: "bloque", note: "Erreur serveur, deux essais." },
      { url: DSP_COFFRETS, label: "Destockplus : coffrets cadeaux accessoires", result: "bloque", note: "Erreur serveur." },
      { url: DSP_COFFRETS_CRAVATE, label: "Destockplus : lot de 50 coffrets cravate", result: "bloque", note: "Erreur serveur." },
      { url: DSP_ACC_SAC, label: "Destockplus : accessoires de sac à main, lot de 10", result: "bloque", note: "Erreur serveur." },
      { url: ACCIO_BROCHES, label: "Accio : broches émaillées", result: "bloque", note: "Erreur du site." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet). Les prix AliExpress et Joom cités viennent du comparateur Touslesprix." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur Charles Tyrwhitt, Blancheporte, Greenweez et les offres Joom et AliExpress citées par Touslesprix ; aucun n'est le même produit.",
      "Le port depuis la Chine ou l'Inde n'est pas affiché : il est estimé à 15 € par colis (confiance faible). La douane comprend 3 € de droit + 2 € de frais par colis et la TVA à l'importation de 20 % sur la marchandise et le port.",
      "La liste Alibaba ne donne ni lien par offre, ni ancienneté des fournisseurs, ni délai, ni matière vérifiable. Les prix en euros sont ceux convertis par Alibaba ce jour-là.",
      "Destockplus (source principale des lots du 06/12 au 15/12) renvoyait une erreur serveur sur toutes les annonces essayées : aucune offre française n'a pu être lue.",
      "Au 16/12/2026, aucune des PR de recherche #6 à #20 n'est fusionnée : ce lot part de main, qui ne contient que le lot du 30/11. Un conflit est attendu dans src/data/research/index.ts.",
    ],
  },
  suppliers: [
    {
      ref: "alibaba-shengzhou-muyang",
      name: "Shengzhou Muyang Tie Garment Co., Ltd. (Alibaba)",
      website: "https://french.alibaba.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 1,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Note 4,8/5 (23 avis) sur la liste Alibaba, ventes non affichées. Minimum 1 pièce. Port et délai non affichés.",
    },
    {
      ref: "alibaba-shengzhou-haoshuai",
      name: "Shengzhou Haoshuai Necktie&Garment Co., Ltd. (Alibaba)",
      website: "https://french.alibaba.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 10,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Note 4,7/5 (307 avis), 346 vendus sur la liste Alibaba. Selon Accio : fabricant, 10 ans, 4,6/5, livraison à temps 95,3 %. Minimum 10.",
    },
    {
      ref: "alibaba-insignia-labs",
      name: "INSIGNIA LABS TECH PRIVATE LIMITED (Alibaba)",
      website: "https://french.alibaba.com",
      country: "Inde",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Note 5/5 sur 2 avis seulement, 294 vendus sur la liste Alibaba. Minimum 12.",
    },
    {
      ref: "alibaba-xuzhou-fanni",
      name: "Xu Zhou Fanni Textile Co., Ltd. (Alibaba)",
      website: "https://french.alibaba.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Note 4,9/5 (96 avis), 251 vendus sur la liste Alibaba. Selon Accio : 7 ans, 4,9/5, livraison à temps 98,7 %. Minimum 12.",
    },
  ],
  items: [
    {
      ref: "2026-12-16-pochette-costume-motifs-muyang",
      name: "Pochette de costume homme à motifs, style vintage",
      category: "Accessoires homme",
      verdict: "a_tester",
      supplier_ref: "alibaba-shengzhou-muyang",
      supplier_name: "Shengzhou Muyang Tie Garment Co., Ltd. (Alibaba, Chine)",
      supplier_url: HANKI,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,5728 € pièce, minimum 1
      unit_price_min_cents: 57,
      unit_price_max_cents: 58,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 1,
      test_quantity: 10,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(58, 10),
      description:
        "Offre « 2019 nouveau Style mouchoir foulards Vintage tissu de costume d'affaires mouchoirs hommes » : 0,5728 € pièce, minimum 1 pièce. Matière, taille et motifs non affichés sur la liste. Test proposé : 10 pochettes à 0,58 € + port estimé 15 € + douane 9,16 € (dont TVA 4,16 €) = 29,96 €. Revient ≈ 3 € pièce.",
      characteristics: [
        { label: "Prix", value: "0,5728 € pièce (liste Alibaba)", status: "confirme" },
        { label: "Commande minimum", value: "1 pièce (liste Alibaba)", status: "confirme" },
        { label: "Style", value: "« Vintage », pour costume d'affaires (titre de l'offre)", status: "non_verifie" },
        { label: "Matière", value: "Non indiquée", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
        { label: "Finition des bords", value: "Non indiquée", status: "non_verifie" },
      ],
      availability: "Stock non affiché ; aucune vente affichée sur la liste.",
      competition: [
        {
          label: "Charles Tyrwhitt : pochette de costume en coton blanc, 32 × 32 cm",
          url: CT_COTON,
          price_cents: 1495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Unie, 100 % coton, marque : repère haut.",
        },
        {
          label: "Joom (via Touslesprix) : serviette de poche homme motif, 24 × 24 cm",
          url: TOUSLESPRIX,
          price_cents: 686,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Pochette à motif bordeaux pour mariage ; d'autres modèles à motifs à 13,71 € et 14,41 €.",
        },
        {
          label: "Joom (via Touslesprix) : pochette satin unie, 15 couleurs",
          url: TOUSLESPRIX,
          price_cents: 340,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Unie et en satin : montre que le bas du marché est à ≈ 3,40 €.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 3 € pour 10. Vendues vers 8 € pièce ou 2 pour 14 €, le test rapporterait ≈ 70 € pour 29,96 € (estimation, demande Vinted non mesurée). Le minimum de 1 pièce permet aussi de commander moins, mais le port pèse alors davantage.",
        demand: "Non mesurée : aucune donnée Vinted. Accessoire de cérémonie (mariages, réveillons), souvent acheté à la dernière minute.",
        positioning: "Pochette à motifs neuve vers 8 €, entre les pochettes satin unies à 3,40 € (Joom) et les pochettes de marque à 14,95 € et plus.",
        seasonality: "Fêtes de fin d'année, puis saison des mariages (avril à septembre).",
        score: 2,
      },
      risks: [
        "Offre peu documentée : aucune matière, aucune taille, aucune vente affichée. Demandez photos réelles et composition avant de payer.",
        "Concurrence très basse en ligne (pochettes satin à 3,40 € sur Joom) : la revente à 8 € dépend des motifs et de la qualité visible sur photo.",
        "Délai de livraison Chine non affiché : un test commandé mi-décembre arrivera sans doute après les fêtes.",
        PORT_RISK,
        IMPORT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « hanki », offre Shengzhou Muyang 0,5728 €, minimum 1", url: HANKI, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Charles Tyrwhitt : pochette coton blanc 14,95 €", url: CT_COTON, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Touslesprix : pochettes et mouchoirs Joom, AliExpress, Blancheporte", url: TOUSLESPRIX, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 8 €, ou 2 pour 14 € : bien sous les pochettes de marque, au-dessus des pochettes satin unies vendues en ligne depuis la Chine.",
        manual_price_cents: null,
      },
      listing: {
        title: "Pochette de costume homme à motifs, neuve",
        description:
          "Pochette de costume pour homme, à motifs, neuve.\n\nArticle neuf, vendu par un professionnel.\n\nMotif et coloris : [à préciser selon l'article reçu]\nMatière : [à relever sur l'étiquette à réception]\nDimensions : [à mesurer à réception]\n\nIdéale pour un mariage, une soirée ou un costume de bureau. Possibilité de lot. Envoi rapide.",
        features: ["Pochette de costume", "À motifs", "Neuve"],
        keywords: ["pochette costume", "pochette de costume homme", "mouchoir de poche", "accessoire mariage", "costume homme"],
        dimensions: null,
        included: ["1 pochette"],
      },
      notes: `Demander au vendeur : photos réelles des motifs, matière, dimensions, finition des bords, port et délai pour 10 pièces vers la France. ${LIST_NOTE}`,
    },
    {
      ref: "2026-12-16-pochette-costume-blanche-coton-haoshuai",
      name: "Pochette de costume homme blanche, coton selon le vendeur",
      category: "Accessoires homme",
      verdict: "deconseille",
      supplier_ref: "alibaba-shengzhou-haoshuai",
      supplier_name: "Shengzhou Haoshuai Necktie&Garment Co., Ltd. (Alibaba, Chine)",
      supplier_url: HANKI,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,6573 € pièce, minimum 10
      unit_price_min_cents: 65,
      unit_price_max_cents: 66,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 10,
      test_quantity: 10,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(66, 10),
      description:
        "Offre « Pochettes de costume blanches pour homme, faites à la main en 100 % coton, vente en gros, haute qualité » : 0,6573 € pièce, minimum 10, 346 vendus. Achat minimal : 10 × 0,66 € + port estimé 15 € + douane 9,32 € = 30,92 €, au-dessus du plafond de test de 30 €.",
      characteristics: [
        { label: "Prix", value: "0,6573 € pièce (liste Alibaba)", status: "confirme" },
        { label: "Commande minimum", value: "10 pièces (liste Alibaba)", status: "confirme" },
        { label: "Matière", value: "100 % coton selon le titre de l'offre", status: "non_verifie" },
        { label: "Fabrication", value: "Faite main selon le titre de l'offre", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "Stock non affiché ; 346 vendus.",
      competition: [
        {
          label: "Charles Tyrwhitt : pochette de costume en coton blanc, 32 × 32 cm",
          url: CT_COTON,
          price_cents: 1495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même type d'article, autre fabricant et taille connue.",
        },
      ],
      analysis: {
        potential:
          "Bon par pièce (≈ 3,09 € de revient contre 14,95 € pour une pochette coton blanc de marque), mais l'achat minimal dépasse le plafond de test de 0,92 €. À reprendre si le port réel est inférieur à 14 € ou dans une commande groupée.",
        demand: "Non mesurée. Pochette blanche = la plus classique, mais aussi la plus facile à trouver.",
        positioning: "Sans objet tant que le test dépasse le plafond.",
        seasonality: "Mariages (avril à septembre) et fêtes.",
        score: 2,
      },
      risks: [
        "Achat minimal estimé à 30,92 €, au-dessus du plafond de 30 € fixé pour un test.",
        "Matière et fabrication main affirmées par le vendeur seulement.",
        PORT_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « hanki », offre Shengzhou Haoshuai 0,6573 €, minimum 10", url: HANKI, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Accio : Shengzhou Haoshuai, fabricant, 10 ans, 4,6/5", url: ACCIO_POCHETTES, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Charles Tyrwhitt : pochette coton blanc 14,95 €", url: CT_COTON, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté pour ce test : 0,92 € au-dessus du plafond. Si le vendeur annonce un port de moins de 14 €, la fiche devient testable.",
    },
    {
      ref: "2026-12-16-mouchoirs-coton-rayures-insignia",
      name: "Mouchoirs homme blancs à rayures tissées, coton selon le vendeur",
      category: "Mouchoirs en tissu",
      verdict: "deconseille",
      supplier_ref: "alibaba-insignia-labs",
      supplier_name: "INSIGNIA LABS TECH PRIVATE LIMITED (Alibaba, Inde)",
      supplier_url: HANKI,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,2348 € pièce, minimum 12
      unit_price_min_cents: 23,
      unit_price_max_cents: 24,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(24, 12),
      description:
        "Offre « Vente en gros de mouchoirs pour homme en coton doux 100 %, blancs à rayures et tissés » : 0,2348 € pièce, minimum 12, 294 vendus. Test de 12 : 2,88 € + port estimé 15 € + douane 8,58 € = 26,46 €, soit ≈ 2,21 € par mouchoir et ≈ 13,23 € pour un lot de 6, plus cher que les lots de 6 neufs vendus 12,99 € chez Blancheporte.",
      characteristics: [
        { label: "Prix", value: "0,2348 € pièce (liste Alibaba)", status: "confirme" },
        { label: "Commande minimum", value: "12 pièces (liste Alibaba)", status: "confirme" },
        { label: "Matière", value: "100 % coton selon le titre de l'offre", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "Stock non affiché ; 294 vendus.",
      competition: [
        {
          label: "Blancheporte (via Touslesprix) : mouchoirs travail pur coton, lot de 6",
          url: TOUSLESPRIX,
          price_cents: 1299,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Lot de 6 d'enseigne française, moins cher que notre revient pour 6.",
        },
        {
          label: "Joom (via Touslesprix) : lot de 12 mouchoirs colorés coton 40 × 40 cm",
          url: TOUSLESPRIX,
          price_cents: 1116,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "12 mouchoirs livrés pour 11,16 € : plus bas que notre coût de test.",
        },
        {
          label: "Greenweez : mouchoirs lavables coton Alterosac, lot de 4, 25 × 25 cm",
          url: GREENWEEZ,
          price_cents: 1290,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Positionnement « zéro déchet » de marque.",
        },
      ],
      analysis: {
        potential: "Nul : le revient d'un lot de 6 (≈ 13,23 €) dépasse le prix d'un lot de 6 neuf chez Blancheporte (12,99 €) et 12 mouchoirs se vendent 11,16 € sur Joom.",
        demand: "Non mesurée.",
        positioning: "Sans objet.",
        seasonality: "Hiver.",
        score: 1,
      },
      risks: [
        "Aucune marge possible face aux lots de 6 à 12,99 € et aux lots de 12 à 11,16 €.",
        "Fournisseur noté sur 2 avis seulement.",
        PORT_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « hanki », offre INSIGNIA LABS 0,2348 €, minimum 12", url: HANKI, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Touslesprix : Blancheporte lot de 6 à 12,99 €, Joom lot de 12 à 11,16 €", url: TOUSLESPRIX, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Greenweez : Alterosac lot de 4 à 12,90 €", url: GREENWEEZ, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : le port et la douane d'un petit colis rendent le produit plus cher que le neuf en enseigne.",
    },
    {
      ref: "2026-12-16-mouchoirs-brodes-festonnes-fanni",
      name: "Mouchoirs blancs brodés à bord festonné, 11 pouces, coton selon le vendeur",
      category: "Mouchoirs en tissu",
      verdict: "deconseille",
      supplier_ref: "alibaba-xuzhou-fanni",
      supplier_name: "Xu Zhou Fanni Textile Co., Ltd. (Alibaba, Chine)",
      supplier_url: HANKI,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,4226 € pièce, minimum 12
      unit_price_min_cents: 42,
      unit_price_max_cents: 43,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(43, 12),
      description:
        "Offre « Mouchoirs de mariage en coton blanc uni 60S, doux, carrés de 11 pouces, avec broderie et bord festonné » : 0,4226 € pièce, minimum 12, 251 vendus. Test de 12 : 5,16 € + port estimé 15 € + douane 9,03 € = 29,19 €, soit ≈ 2,43 € pièce, alors que 10 mouchoirs blancs à bord festonné se vendent 13,99 € sur AliExpress (≈ 1,40 € pièce, prix lu via Touslesprix).",
      characteristics: [
        { label: "Prix", value: "0,4226 € pièce (liste Alibaba)", status: "confirme" },
        { label: "Commande minimum", value: "12 pièces (liste Alibaba)", status: "confirme" },
        { label: "Taille", value: "Carré de 11 pouces (≈ 28 cm) selon le titre de l'offre", status: "non_verifie" },
        { label: "Matière", value: "Coton 60S selon le titre de l'offre", status: "non_verifie" },
        { label: "Finition", value: "Brodé, bord festonné selon le titre de l'offre", status: "non_verifie" },
      ],
      availability: "Stock non affiché ; 251 vendus.",
      competition: [
        {
          label: "AliExpress (via Touslesprix) : 10 mouchoirs coton blanc à bord croissant, 28 cm",
          url: TOUSLESPRIX,
          price_cents: 1399,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit très proche, mais vendeur et modèle différents : ≈ 1,40 € pièce.",
        },
      ],
      analysis: {
        potential: "Faible : ≈ 2,43 € de revient, quand le même type d'article se trouve à ≈ 1,40 € pièce sur AliExpress. Revendre au-dessus de 5 € pièce paraît peu crédible.",
        demand: "Non mesurée. Article de mariage, demande saisonnière.",
        positioning: "Sans objet.",
        seasonality: "Saison des mariages (avril à septembre).",
        score: 1,
      },
      risks: [
        "Concurrence directe moins chère que notre coût de revient.",
        "Article saisonnier commandé hors saison.",
        PORT_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « hanki », offre Xu Zhou Fanni 0,4226 €, minimum 12", url: HANKI, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Accio : Xu Zhou Fanni, 7 ans, 4,9/5", url: ACCIO_POCHETTES, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Touslesprix : 10 mouchoirs blancs bord croissant à 13,99 € (AliExpress)", url: TOUSLESPRIX, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : un concurrent direct vend moins cher que notre coût de revient.",
    },
  ],
};

