import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 14/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 13/12 : annonces Destockplus trouvées par recherche web
 * « destockplus lot … ». Nouveaux rayons : gants d'hiver (cuir, polaire de marque,
 * maille avec fibre de lapin), petite maroquinerie homme (portefeuilles, sacoche).
 */
const AT = "2026-12-14T05:30:00.000Z";

const TEXTILE_RISK =
  "Textile ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : le coût de revient retient donc le prix + 20 % de TVA. À demander au vendeur avant de commander.";

const MIN_RISK =
  "Le vendeur n'affiche ni minimum de commande ni port pour une petite quantité : le test suppose qu'il accepte de vendre quelques pièces. Demandez un devis avant de payer.";

const BRAND_RISK =
  "Article de marque en déstockage : l'annonce ne dit rien de la provenance ni de l'authenticité. Exigez une facture d'origine avant d'acheter ; sans elle, risque de contrefaçon.";

const GANTS_CUIR = "https://www.destockplus.com/acheter/c-964347-gants-cuir.html";
const GANTS_LOTTO = "https://www.destockplus.com/acheter/c-970891-080055-gants-pour-femmes-de-lotto.html";
const GANTS_HAPPY = "https://www.destockplus.com/acheter/c-525577-gants-femme.html";
const GANTS_SCTRANS = "https://www.destockplus.com/acheter/c-547209-gants-femme.html";
const LCS = "https://www.destockplus.com/acheter/c-832872-portefeuilles-le-coq-sportif.html";
const WELLYS = "https://www.destockplus.com/acheter/c-950048-wellys-portefeuille-pour-homme.html";
const SACOCHE = "https://www.destockplus.com/acheter/c-607472-sacoche-noire-pour-homme-portee.html";
const SAC_EPAULE = "https://www.destockplus.com/acheter/c-607474-sac-noir-shopping-porte-epaule.html";
const BLASTAR = "https://www.destockplus.com/acheter/c-859132-sac-shopping-pliable-blastar-en.html";
const SACS_TNT = "https://www.destockplus.com/acheter/c-816555-sac-shopping-bretelles-46cm-hauteur.html";
const SACS_FEUTRE = "https://www.destockplus.com/acheter/c-528604-lot-de-2-sacs-en-feutre-amanite.html";
const BRETELLES = "https://www.destockplus.com/acheter/c-956359-ceinture-bretelles-pour-homme-stock.html";
const BROCHE = "https://www.destockplus.com/acheter/c-935219-bijoux-broche-costume-rose-ceremonie.html";
const DELSEY = "https://www.destockplus.com/acheter/c-951287-lot-en-destockage-sac-a-dos-impermeable.html";
const BUBBA = "https://www.destockplus.com/acheter/c-906658-vente-lot-de-sac-a-dos-et-sacs.html";
const POCHETTES = "https://www.destockplus.com/acheter/c-930042-lot-pochette-femme-beaute.html";
const SACOCHE_EMPREINTE = "https://www.destockplus.com/acheter/c-944536-sacoche-compact-avec-bandouliere.html";
const LR_GANTS = "https://www.laredoute.fr/pplp/100/157878/640/cat-83812.aspx";
const LR_SACOCHES = "https://www.laredoute.fr/pplp/100/157938/245/147241/cat-157945.aspx";
const ZALANDO_PIECES = "https://www.zalando.fr/gants/pieces";
const PRIMARK_PORTEFEUILLE = "https://www.primark.com/fr-be/p/portefeuille-zippe-texture-bleu-991183061505";
const EBAY_PORTEFEUILLE = "https://www.ebay.fr/itm/401488669889";

export const BATCH_2026_12_14: ResearchBatch = {
  run: {
    ref: "2026-12-14-planifie",
    title: "Recherche planifiée : gants cuir, gants polaire Lotto, gants Happy time, portefeuilles Le Coq Sportif et Wellys, sacoche homme",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-14T05:05:00.000Z",
    finished_at: "2026-12-14T05:45:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : annonces Destockplus. Pistes étudiées : gants en cuir femme (Ouistreham), gants polaire Lotto (Allemagne), gants femme Happy time (Aubervilliers), portefeuilles Le Coq Sportif (Choisy-le-Roi), portefeuille Wellys (Belgique), sacoche homme nylon (La Tour du Pin). Écartés sans fiche : sac pliable publicitaire Blastar (revente sous 8 €), sacs TNT par 200 000 (Maroc), sacs en feutre (minimum 200 €), sac porté épaule à 16,90 €, broche rose (sans prix), bretelles par 1 000 (Chine), sac à dos Delsey (100 pièces minimum), sacs Bubba (lot de 600), pochettes « Femme de voyou » (1 200 €), gants cuir SC Trans (1 000 pièces), sacoche à empreinte digitale (électronique, sans prix).",
    summary:
      "6 produits étudiés, 1 à tester, 5 déconseillés. Candidat : les gants en cuir femme à 6 € pièce (vendeur à Ouistreham), ≈ 27,60 € pour un test de 3 paires avec TVA prudente et port estimé, soit ≈ 9,20 € de revient, à revendre vers 15 € ; les gants en cuir d'enseigne relevés coûtent de 19,99 € (Pieces) à 23,99 € (Isotoner, La Redoute), mais modèles, tailles et coloris sont imposés par le lot et le cuir n'est pas vérifié. Déconseillés : gants polaire Lotto (minimum 30 paires, ≈ 76 €, au-dessus du plafond de test, mais revient ≈ 2,55 € : piste pour une commande plus grosse), gants Happy time (lot de 12, ≈ 43 €), portefeuilles Le Coq Sportif (lot de 258, 516 € HT, authenticité non indiquée), portefeuille Wellys (≈ 20 € de revient pour 1 pièce contre 6 € pour un portefeuille zippé Primark) et sacoche homme nylon (≈ 23,40 € de revient, au niveau d'une sacoche Ellesse à 23,90 €).",
    sources_checked: [
      { url: GANTS_CUIR, label: "Destockplus : gants cuir femme, 6 € (bigsol, Ouistreham)", result: "lu" },
      { url: GANTS_LOTTO, label: "Destockplus : gants polaire femme Lotto, 1,90 € (Megastock GmbH, Allemagne)", result: "lu" },
      { url: GANTS_HAPPY, label: "Destockplus : gants femme Happy time, 2,60 € par lot de 12 (montre93300, Aubervilliers)", result: "lu" },
      { url: GANTS_SCTRANS, label: "Destockplus : gants femme cuir, 1,50 € HT (SC Trans, Gennevilliers)", result: "lu", note: "Stock de 1 000 pièces en 8 cartons, minimum non affiché : écarté sans fiche, vente à la pièce improbable." },
      { url: LCS, label: "Destockplus : portefeuilles Le Coq Sportif, 2 € HT (Firoza Distribution)", result: "lu" },
      { url: WELLYS, label: "Destockplus : portefeuille homme Wellys, 10 € HT (MSY Invest, Belgique)", result: "lu" },
      { url: SACOCHE, label: "Destockplus : sacoche noire homme nylon, dès 14,50 € (Maghill)", result: "lu" },
      { url: SAC_EPAULE, label: "Destockplus : sac noir shopping porté épaule, dès 16,90 € (Maghill)", result: "lu", note: "≈ 26 € de revient pour 1 pièce, dimensions absentes : écarté sans fiche." },
      { url: BLASTAR, label: "Destockplus : sac shopping pliable Blastar, 0,90 € HT (coolminiprix)", result: "lu", note: "Objet publicitaire en tissu non tissé : revente probable sous 8 €, pas de fiche." },
      { url: SACS_TNT, label: "Destockplus : sacs shopping TNT, 200 000 pièces (Casablanca)", result: "lu", note: "Conteneur entier, FOB Maroc : pas de fiche." },
      { url: SACS_FEUTRE, label: "Destockplus : lot de 2 sacs en feutre Amanite et Souris (lyberta.distribution)", result: "lu", note: "Commande minimale 200 € : pas de fiche." },
      { url: BRETELLES, label: "Destockplus : bretelles homme, 1 000 pièces minimum (ORLIS JFJ, Chine)", result: "lu", note: "Minimum 1 000 pièces : pas de fiche." },
      { url: BROCHE, label: "Destockplus : broche rose de costume, 25 000 pièces (iggy92)", result: "lu", note: "Aucun prix affiché : pas de fiche." },
      { url: DELSEY, label: "Destockplus : sac à dos Delsey Securain, dès 28,50 € (sdpie)", result: "lu", note: "100 pièces minimum : pas de fiche." },
      { url: BUBBA, label: "Destockplus : sacs à dos Bubba bags, lot de 600 (Bubba2019)", result: "lu", note: "Lot entier de 600 produits : pas de fiche." },
      { url: POCHETTES, label: "Destockplus : 1 700 pochettes « Femme de voyou » (Florette Paquerette)", result: "lu", note: "1 200 € le lot : pas de fiche." },
      { url: SACOCHE_EMPREINTE, label: "Destockplus : sacoche à verrouillage par empreinte digitale (Favestar)", result: "lu", note: "Produit électronique (DEEE, CE) et prix « selon commande » : écarté sans fiche." },
      { url: LR_GANTS, label: "La Redoute : gants femme (page 1 sur 3)", result: "lu", note: "Gants en cuir de 23,99 € (Isotoner) à 109,95 € ; Etam 27,99 €." },
      { url: ZALANDO_PIECES, label: "Zalando : gants Pieces", result: "lu", note: "Gants PCCELLIE 19,99 € (cuir selon la description d'image), lot de 3 gants tactiles 16,99 €." },
      { url: LR_SACOCHES, label: "La Redoute : sacs bandoulière homme", result: "partiel", note: "Matières rarement affichées ; sacoche Ellesse City Pack 23,90 €." },
      { url: PRIMARK_PORTEFEUILLE, label: "Primark Belgique : portefeuille zippé texturé", result: "lu" },
      { url: EBAY_PORTEFEUILLE, label: "eBay : portefeuille homme sans marque (vendeur pro)", result: "lu", note: "5,99 € + 9,99 € de port ; pas un Wellys." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur La Redoute, Zalando, Primark et eBay, aucun n'étant le même produit.",
      "Aucun vendeur n'affiche de port pour une petite quantité : il est estimé à 6 € par colis en France, 8 € depuis la Belgique ou l'Allemagne. Confiance faible : demandez un devis avant toute commande.",
      "HT ou TTC n'est pas précisé sur les annonces des gants cuir, des gants Lotto, des gants Happy time et de la sacoche : le coût de revient retient partout le prix + 20 % de TVA (hypothèse prudente). Pour Wellys (Belgique), la TVA belge de 21 % est retenue.",
      "Les annonces Destockplus ne sont pas datées : le stock a pu partir. Les notes des vendeurs vont de 2,6 à 5 sur 5.",
      "Le seul produit à tester est un lot « différents modèles, différentes tailles, différents coloris » : vous ne choisirez peut-être pas ce que vous recevez, et la matière cuir n'est affirmée que par l'annonce.",
      "Au 14/12/2026, aucune des PR de recherche #6 à #18 n'est fusionnée : ce lot part de main, qui ne contient que le lot du 30/11. Un conflit est attendu dans src/data/research/index.ts.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-bigsol",
      name: "bigsol (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Ouistreham (14150), inscrit le 26/01/2021, note 2,6/5 (annonce 3,2/5). Port, minimum et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-megastock",
      name: "Megastock GmbH (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "Allemagne",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 30,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Villingen-Schwenningen, inscrit le 24/11/2020, note 2,8/5. Minimum 30 paires sur l'annonce Lotto. Port et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-montre93300",
      name: "montre93300 (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Aubervilliers (93300), inscrit le 28/05/2012, note 2,6/5. Vente par lot de 12. Port et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-firoza",
      name: "Firoza Distribution SAS (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 258,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Choisy-le-Roi (94600), inscrit le 29/06/2007, note 5/5 (annonce 4,6/5). Prix HT. Vente par lot complet. Port non affiché.",
    },
    {
      ref: "destockplus-msyinvest",
      name: "MSY Invest BV (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "Belgique",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Rumst (2840), inscrit le 23/04/2010, note 4/5. Prix HT, TVA en sus. Minimum, stock et port non affichés.",
    },
    {
      ref: "destockplus-maghill",
      name: "Sté Maghill (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à La Tour du Pin (38110), inscrit le 09/10/2014, note 2,9/5. Prix « à partir de », HT/TTC, minimum et port non affichés.",
    },
  ],
  items: [
    {
      ref: "2026-12-14-gants-cuir-femme-assortis",
      name: "Gants femme en cuir, modèles, tailles et coloris assortis",
      category: "Gants et accessoires d'hiver",
      verdict: "a_tester",
      supplier_ref: "destockplus-bigsol",
      supplier_name: "bigsol, Ouistreham (14) (Destockplus)",
      supplier_url: GANTS_CUIR,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 6,00 €, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 600,
      unit_price_max_cents: 720,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 3,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de gants en cuir pour femme, « différents modèles, différentes tailles, différents coloris » selon l'annonce, 6 € (HT ou TTC non précisé), quantité affichée 50. Test proposé : 3 paires à 7,20 € (TVA prudente) + port estimé 6 € = 27,60 €. Revient ≈ 9,20 € la paire.",
      characteristics: [
        { label: "Prix", value: "6,00 € (annonce)", status: "confirme" },
        { label: "Quantité affichée", value: "50 (lot ou stock : non précisé)", status: "confirme" },
        { label: "Matière", value: "« Cuir » selon l'annonce, étiquette non vue", status: "non_verifie" },
        { label: "Modèles, tailles, coloris", value: "Assortis, non détaillés", status: "non_verifie" },
        { label: "Doublure", value: "Non indiquée", status: "non_verifie" },
        { label: "Marque et provenance", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "Quantité affichée : 50 ; annonce non datée.",
      competition: [
        {
          label: "La Redoute : Isotoner, gants en cuir doublés imitation fourrure",
          url: LR_GANTS,
          price_cents: 2399,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Gants de marque, doublure connue : prix plancher des gants cuir sur la page, pas le même produit.",
        },
        {
          label: "Zalando : Pieces PCCELLIE, gants noirs",
          url: ZALANDO_PIECES,
          price_cents: 1999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Cuir selon la description d'image seulement ; repère de prix.",
        },
        {
          label: "La Redoute : Etam, gants en cuir BRUNE",
          url: LR_GANTS,
          price_cents: 2799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 9,20 € la paire pour 3. Vendus vers 15 €, le test rapporterait ≈ 45 € de chiffre d'affaires pour 27,60 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Accessoire d'hiver et idée cadeau en décembre.",
        positioning: "Gants cuir neufs sans marque vers 15 €, sous les gants cuir d'enseigne relevés entre 19,99 € et 27,99 €.",
        seasonality: "Novembre à février ; à écouler avant la fin de l'hiver.",
        score: 3,
      },
      risks: [
        "Lot assorti : vous ne choisissez peut-être ni la taille ni le coloris. Des tailles extrêmes se vendront moins bien.",
        "Cuir non vérifié : sans étiquette ou marquage, n'écrivez pas « cuir » dans l'annonce.",
        "La quantité 50 peut désigner un lot à vendre en entier (≈ 300 € ou plus) : confirmez la vente à la paire.",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : gants cuir femme 6 €", url: GANTS_CUIR, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "La Redoute : gants femme, cuir dès 23,99 €", url: LR_GANTS, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Zalando : gants Pieces dès 16,99 €", url: ZALANDO_PIECES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 15 € : nettement sous les gants cuir d'enseigne, car matière, doublure et marque ne sont pas confirmées.",
        manual_price_cents: null,
      },
      listing: {
        title: "Gants femme neufs, taille [à vérifier à réception]",
        description:
          "Paire de gants femme neuve.\n\nArticle neuf, vendu par un professionnel.\n\nTaille : [à vérifier à réception]\nLongueur : [à mesurer à réception]\nMatière : [à vérifier sur l'étiquette à réception]\nDoublure : [à vérifier à réception]\nColoris : [à préciser selon l'article reçu]\n\nEnvoi rapide.",
        features: ["Gants femme", "Neufs"],
        keywords: ["gants femme", "gants hiver", "gants", "accessoire hiver", "idée cadeau"],
        dimensions: null,
        included: ["1 paire de gants"],
      },
      notes: "Demander au vendeur : vente de 3 paires, choix des tailles et coloris, port, HT ou TTC, photo réelle et présence d'une étiquette de composition.",
    },
    {
      ref: "2026-12-14-gants-polaire-lotto-femme",
      name: "Gants femme en polaire Lotto, logo en strass, taille unique",
      category: "Gants et accessoires d'hiver",
      verdict: "deconseille",
      supplier_ref: "destockplus-megastock",
      supplier_name: "Megastock GmbH, Villingen-Schwenningen (Allemagne) (Destockplus)",
      supplier_url: GANTS_LOTTO,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 1,90 € la paire, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 190,
      unit_price_max_cents: 228,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 30,
      test_quantity: 30,
      inbound_shipping_cents: 800,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Gants femme en polaire de la marque Lotto selon l'annonce, petit logo en strass, élastique au poignet, crochet d'attache, noirs, taille unique. 1,90 € la paire (HT ou TTC non précisé), minimum 30 paires. Achat minimal : 30 x 2,28 € (TVA prudente) + port estimé 8 € = 76,40 €, au-dessus du plafond de test de 30 €. Revient ≈ 2,55 € la paire.",
      characteristics: [
        { label: "Prix", value: "1,90 € la paire (annonce)", status: "confirme" },
        { label: "Minimum", value: "30 paires (annonce)", status: "confirme" },
        { label: "Matière", value: "Polaire (annonce)", status: "non_verifie" },
        { label: "Coloris et taille", value: "Noir, taille unique (annonce)", status: "confirme" },
        { label: "Authenticité Lotto", value: "Non documentée", status: "non_verifie" },
      ],
      availability: "30 paires.",
      competition: [
        {
          label: "Zalando : Pieces, lot de 3 paires de gants tactiles",
          url: ZALANDO_PIECES,
          price_cents: 1699,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Autre marque et autre matière ; repère de prix seulement.",
        },
      ],
      analysis: {
        potential: "Bon par pièce (revient ≈ 2,55 €), mais l'achat minimal de ≈ 76 € dépasse le plafond de test de 30 €.",
        demand: "Non mesurée. Une marque connue aide la vente, à condition que l'authenticité soit prouvée.",
        positioning: "Gants de marque neufs vers 8 €, si un achat plus gros est un jour validé.",
        seasonality: "Novembre à février.",
        score: 2,
      },
      risks: [
        "Achat minimal de 30 paires, ≈ 76 € : hors du plafond de test de 30 € et 3/4 du budget marchandise.",
        "30 paires identiques en taille unique à écouler sur une seule saison.",
        "Achat dans un autre pays de l'UE : régime de TVA à confirmer avec le vendeur.",
        BRAND_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : gants polaire femme Lotto 1,90 €", url: GANTS_LOTTO, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Zalando : gants Pieces", url: ZALANDO_PIECES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé pour un test : minimum de commande trop élevé. À revoir si vous acceptez un achat de ≈ 76 €.",
        manual_price_cents: null,
      },
      listing: {},
      notes: "Piste à garder si le budget permet un achat plus gros : demander une facture d'origine Lotto.",
    },
    {
      ref: "2026-12-14-gants-femme-happy-time-lot-12",
      name: "Gants femme Happy time, fibre de lapin mélangée, lot de 12",
      category: "Gants et accessoires d'hiver",
      verdict: "deconseille",
      supplier_ref: "destockplus-montre93300",
      supplier_name: "montre93300, Aubervilliers (93) (Destockplus)",
      supplier_url: GANTS_HAPPY,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 2,60 € la paire, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 260,
      unit_price_max_cents: 312,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Gants femme référence FM-G-1B, coloris assortis noir, chocolat et gris, taille unique, composition annoncée 30 % lapin, 45 % polyester et 25 % coton. 2,60 € la paire (HT ou TTC non précisé), vente par lot de 12. Achat minimal : 12 x 3,12 € + port estimé 6 € = 43,44 €, au-dessus du plafond de test. Revient ≈ 3,62 € la paire.",
      characteristics: [
        { label: "Prix", value: "2,60 € la paire (annonce)", status: "confirme" },
        { label: "Vente", value: "Par lot de 12 (annonce)", status: "confirme" },
        { label: "Composition", value: "30 % lapin, 45 % polyester, 25 % coton (annonce), étiquette non vue", status: "non_verifie" },
        { label: "Coloris", value: "Noir, chocolat, gris, assortis (annonce)", status: "confirme" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "Zalando : Pieces, lot de 3 paires de gants tactiles",
          url: ZALANDO_PIECES,
          price_cents: 1699,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Autre matière ; repère de prix seulement.",
        },
      ],
      analysis: {
        potential: "Faible : lot de 12 à ≈ 43 € au-dessus du plafond de test, coloris imposés.",
        demand: "Non mesurée.",
        positioning: "Aucun test possible sous 30 €.",
        seasonality: "Novembre à février.",
        score: 1,
      },
      risks: [
        "Achat minimal de 12 paires, ≈ 43 € : au-dessus du plafond de test.",
        "Fibre animale (lapin) annoncée : composition à vérifier sur l'étiquette avant toute annonce, et certains acheteurs l'évitent.",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [{ label: "Destockplus : gants femme Happy time 2,60 €", url: GANTS_HAPPY, kind: "fournisseur", observed_at: AT, status: "lu" }],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : lot minimal au-dessus du plafond de test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-14-portefeuilles-le-coq-sportif-lot-258",
      name: "Portefeuilles Le Coq Sportif, lot de 258",
      category: "Petite maroquinerie",
      verdict: "deconseille",
      supplier_ref: "destockplus-firoza",
      supplier_name: "Firoza Distribution, Choisy-le-Roi (94) (Destockplus)",
      supplier_url: LCS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 2,00 € HT la pièce ; max = + 20 % de TVA
      unit_price_min_cents: 200,
      unit_price_max_cents: 240,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 258,
      test_quantity: 258,
      inbound_shipping_cents: 2000,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de portefeuilles Le Coq Sportif selon l'annonce, 2 € HT la pièce, vendu par lot complet de 258 pièces (516 € HT). Ni matière, ni dimensions, ni coloris, ni provenance indiqués. Achat minimal ≈ 639 € TTC avec port estimé 20 € : très au-dessus du budget de 100 €.",
      characteristics: [
        { label: "Prix", value: "2,00 € HT la pièce, 516 € HT le lot (annonce)", status: "confirme" },
        { label: "Lot", value: "258 pièces (annonce)", status: "confirme" },
        { label: "Modèles, matière, coloris", value: "Non indiqués", status: "non_verifie" },
        { label: "Authenticité", value: "Non documentée", status: "non_verifie" },
      ],
      availability: "Lot de 258 pièces.",
      competition: [],
      analysis: {
        potential: "Prix à la pièce très bas pour une marque connue, mais lot 6 fois plus cher que tout le budget.",
        demand: "Non mesurée.",
        positioning: "Hors budget.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: ["Lot entier de 516 € HT : au-dessus du budget marchandise de 100 €.", BRAND_RISK],
      sources: [{ label: "Destockplus : portefeuilles Le Coq Sportif 2 € HT", url: LCS, kind: "fournisseur", observed_at: AT, status: "lu" }],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : lot hors budget.",
        manual_price_cents: null,
      },
      listing: {},
      notes: "Vendeur le mieux noté vu sur Destockplus (5/5) : à recontacter si le budget augmente ou pour demander s'il vend des lots plus petits.",
    },
    {
      ref: "2026-12-14-portefeuille-homme-wellys",
      name: "Portefeuille-porte-monnaie homme Wellys en PU, dragonne",
      category: "Petite maroquinerie",
      verdict: "deconseille",
      supplier_ref: "destockplus-msyinvest",
      supplier_name: "MSY Invest BV, Rumst (Belgique) (Destockplus)",
      supplier_url: WELLYS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 10,00 € HT ; max = + 21 % de TVA belge
      unit_price_min_cents: 1000,
      unit_price_max_cents: 1210,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 1,
      inbound_shipping_cents: 800,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Portefeuille-porte-monnaie homme Wellys d'aspect cuir en PU, 22 x 4 x 13 cm et 225 g selon l'annonce, compartiments cartes et billets, compartiment zippé, fermeture éclair, dragonne. 10 € HT. Test d'une pièce : 12,10 € (TVA belge 21 %) + port estimé 8 € = 20,10 € de revient.",
      characteristics: [
        { label: "Prix", value: "10,00 € HT (annonce)", status: "confirme" },
        { label: "Dimensions", value: "22 x 4 x 13 cm (annonce)", status: "confirme" },
        { label: "Matière", value: "PU (annonce)", status: "non_verifie" },
        { label: "Coloris", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "Primark Belgique : portefeuille zippé texturé",
          url: PRIMARK_PORTEFEUILLE,
          price_cents: 600,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Portefeuille zippé en polyuréthane, sans dragonne : autre produit.",
        },
        {
          label: "eBay : portefeuille homme sans marque, vendeur pro",
          url: EBAY_PORTEFEUILLE,
          price_cents: 599,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Plus 9,99 € de port ; pas un Wellys.",
        },
      ],
      analysis: {
        potential: "Nul : ≈ 20 € de revient pour un portefeuille en PU vendu 6 € chez Primark.",
        demand: "Non mesurée. Marque peu connue en France.",
        positioning: "Aucun positionnement rentable possible.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: ["Revient très au-dessus des portefeuilles PU d'enseigne.", "Achat dans un autre pays de l'UE : régime de TVA à confirmer."],
      sources: [
        { label: "Destockplus : portefeuille homme Wellys 10 € HT", url: WELLYS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Primark Belgique : portefeuille zippé 6 €", url: PRIMARK_PORTEFEUILLE, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : revient trois fois supérieur au prix de détail d'un portefeuille PU.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-14-sacoche-homme-nylon-maghill",
      name: "Sacoche homme noire en nylon, portée épaule ou bandoulière",
      category: "Sacs",
      verdict: "deconseille",
      supplier_ref: "destockplus-maghill",
      supplier_name: "Sté Maghill, La Tour du Pin (38) (Destockplus)",
      supplier_url: SACOCHE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : « à partir de 14,50 € », HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 1450,
      unit_price_max_cents: 1740,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 1,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Sacoche homme noire, extérieur nylon garni synthétique et intérieur synthétique selon l'annonce, fermeture principale zippée, poche avant, poche plaquée intérieure et extérieure. Dimensions non indiquées. « À partir de 14,50 € » (HT ou TTC non précisé). Test d'une pièce : 17,40 € + port estimé 6 € = 23,40 € de revient.",
      characteristics: [
        { label: "Prix", value: "À partir de 14,50 € (annonce)", status: "confirme" },
        { label: "Matière", value: "Nylon garni synthétique, intérieur synthétique (annonce)", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
        { label: "Coloris", value: "Noir (titre)", status: "confirme" },
      ],
      availability: "Stock non affiché.",
      competition: [
        {
          label: "La Redoute : Ellesse, sacoche bandoulière zippée City Pack",
          url: LR_SACOCHES,
          price_cents: 2390,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Sacoche de marque, matière non affichée : repère de prix.",
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 23,40 € pour une sacoche sans marque, au niveau d'une sacoche Ellesse neuve à 23,90 €.",
        demand: "Non mesurée.",
        positioning: "Aucun positionnement rentable possible.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: ["Revient égal au prix d'une sacoche de marque en ligne.", "Dimensions inconnues.", HT_RISK],
      sources: [
        { label: "Destockplus : sacoche noire homme dès 14,50 €", url: SACOCHE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "La Redoute : sacs bandoulière homme", url: LR_SACOCHES, kind: "concurrence", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : aucune marge possible face aux sacoches de marque.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
