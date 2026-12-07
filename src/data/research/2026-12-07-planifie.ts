import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 07/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite du lot du 06/12 : la boutique Destockplus du soldeur Soldeo (Prades) a été parcourue
 * en entier (page 1), car ses lots affichent prix et port et n'ont pas de douane.
 */
const AT = "2026-12-07T05:50:00.000Z";

const IMPORT_RISK =
  "Frais d'import estimés : TVA à l'importation 20 % (non récupérable en franchise de TVA) + droit forfaitaire 3 € et frais de traitement 2 € par catégorie d'article et par colis (douane.gouv.fr). Le régime exact d'un achat professionnel sur Alibaba reste à confirmer au moment de la commande.";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const SHIPPING_RISK =
  "Frais de port Chine → France non affichés : estimés à 15 € pour un petit colis (confiance faible).";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : il faudrait alors ajouter 20 % de TVA. À demander au vendeur avant de commander.";

const DOUANE_SOURCE = {
  label: "Douane : petits colis",
  url: "https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne",
  kind: "reglementation" as const,
  observed_at: AT,
  status: "lu" as const,
};

const SOLDEO_SHOP = "https://www.destockplus.com/boutique-grossiste-soldeo66.html";
const BELTS_50 = "https://www.destockplus.com/acheter/c-668767-50-ceintures-divers-fashion.html";
const INSOLES_100 = "https://www.destockplus.com/acheter/c-668750-100-paires-de-semelles-diverses.html";
const PRIMARK_BELTS = "https://www.primark.com/fr-fr/c/femme/accessoires/ceintures?page=2";
const PEARL_INSOLES = "https://www.pearl.fr/article/NC9258/3-paires-de-semelles-confort-avec-amorti-mousse-pointures-36-a-38";
const AUCHAN_INSOLES = "https://www.auchan.fr/sensly-semelles-a-decouper-isolante-taille-36-46-blanc/pr-28199f2f-d82f-4b6e-ac99-dc7f172915f5";
const ALIBABA_SOCKS = "https://french.alibaba.com/f/socquettes.html";
const TOUSLESPRIX_PILATES = "https://www.touslesprix.com/achat,chaussettes-pilates.html";

export const BATCH_2026_12_07: ResearchBatch = {
  run: {
    ref: "2026-12-07-planifie",
    title: "Recherche planifiée : lot de 50 ceintures fantaisie, lot de 100 paires de semelles et chaussettes de Pilates",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-07T05:32:00.000Z",
    finished_at: "2026-12-07T06:30:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Pistes étudiées : les lots de la boutique Destockplus de Soldeo (même vendeur que le lot cheveux du 06/12), dont un lot de 50 ceintures fantaisie et un lot de 100 paires de semelles ; des chaussettes de Pilates antidérapantes sur Alibaba. Écartés sans fiche : chaussettes d'hiver doublées sherpa (Accio, aucun prix concurrent lisible), lot de papeterie Soldeo (port non chiffré, état non indiqué), lettres autocollantes pour chambre d'enfant (produit pour enfants), coques d'iPhone 3G (modèle obsolète).",
    summary:
      "3 produits étudiés, 1 à tester, 2 déconseillés. Le candidat est un lot de 50 ceintures fantaisie neuves, étiquetées ou emballées, vendu 20 € + 4,90 € de port par Soldeo (Prades, 66) : 24,90 € le test, ≈ 0,50 € pièce, sans douane. À revendre en lots de 2 ou 3 ceintures vers 8 €, face aux ceintures Primark vendues 3,50 à 14 € (la plupart à 4 à 6 €). Deux réserves : l'annonce dit « destinées aux jeunes filles » (à faire préciser : des tailles enfant seraient à exclure) et ne dit pas si le prix est HT. Ce vendeur est aussi celui du lot cheveux du 06/12 : demander un envoi groupé pour un seul port. Déconseillés : le lot de 100 paires de semelles (29,90 €, contenu et demande Vinted inconnus, risque de dispositif médical si des semelles orthopédiques s'y trouvent) et les chaussettes de Pilates (revient ≈ 5,70 € la paire pour 5 paires, alors que des lots de 3 paires sont vendus 4,99 € en France).",
    sources_checked: [
      { url: SOLDEO_SHOP, label: "Destockplus : boutique Soldeo (page 1 sur 2)", result: "partiel", note: "30 annonces sur 55 lues ; la page 2 n'a pas été lue." },
      { url: BELTS_50, label: "Destockplus : 50 ceintures divers fashion (Soldeo)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-668726-75-ceintures-divers.html", label: "Destockplus : 75 ceintures divers (Soldeo)", result: "lu", note: "30 € + 6,40 € de port = 36,40 € : au-dessus du plafond de 30 €." },
      { url: INSOLES_100, label: "Destockplus : 100 paires de semelles diverses (Soldeo)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-668834-lot-fournitures-de-papeterie-diverses.html", label: "Destockplus : lot de papeterie (Soldeo)", result: "lu", note: "24 € TTC, port non chiffré, état non indiqué : écarté sans fiche." },
      { url: "https://www.destockplus.com/acheter/c-668824-100-accessoires-mode-pour-cheveux.html", label: "Destockplus : 100 accessoires pour cheveux (lot du 06/12)", result: "lu", note: "Relu pour retrouver la boutique du vendeur." },
      { url: "https://www.destockplus.com/acheter/c-551722-lot-n-5-accessoires-chapeaux-parapluies.html", label: "Destockplus : lot n° 5 chapeaux, parapluies, foulards", result: "lu", note: "179 € HT : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-852125-lot-accessoires-de-fete-bijoux.html", label: "Destockplus : lot accessoires de fête et bijoux", result: "lu", note: "800 € : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-930042-lot-pochette-femme-beaute.html", label: "Destockplus : lot de pochettes femme", result: "lu", note: "1 200 € pour 1 700 pièces : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-543527-accessoires-sac-a-main-lot-de-10.html", label: "Destockplus : lot de 10 pochettes en silicone", result: "lu", note: "45 € HT le lot, port sur devis : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-892646-lot-de-60-chaussettes-femme-chevignon.html", label: "Destockplus : 60 lots de chaussettes Chevignon", result: "lu", note: "Aucun prix affiché ; réservé aux entreprises." },
      { url: "https://www.destockplus.com/acheter/recherche-fournisseur-17-soldeur.html", label: "Destockplus : recherche « soldeur » (page 15)", result: "lu", note: "Quincaillerie et outillage seulement." },
      { url: PRIMARK_BELTS, label: "Primark France : ceintures femme (page 2)", result: "lu" },
      { url: "https://bonprix.fr/produit/ceinture-blanc-915104", label: "bonprix : ceinture blanche", result: "partiel", note: "Redirigé vers l'accueil : aucun prix de ceinture lu." },
      { url: PEARL_INSOLES, label: "Pearl : 3 paires de semelles confort", result: "lu" },
      { url: AUCHAN_INSOLES, label: "Auchan : Sensly semelles à découper", result: "lu" },
      { url: ALIBABA_SOCKS, label: "Alibaba : socquettes (40 offres, prix en €)", result: "lu" },
      { url: "https://fr.accio.com/plp/chaussette-fourrée-femme", label: "Accio : chaussettes fourrées femme (30 offres, prix en $)", result: "lu", note: "Aucun lien de fiche ; piste écartée faute de prix concurrent lisible." },
      { url: TOUSLESPRIX_PILATES, label: "Touslesprix : chaussettes Pilates (page 1 sur 7)", result: "lu" },
      { url: "https://www.decathlon.fr/tous-les-sports/pilates-gym-douce/chaussettes-antiderapantes", label: "Decathlon : chaussettes antidérapantes", result: "bloque", note: "Non consulté (refusé lors des recherches précédentes) ; aucun prix Decathlon utilisé." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet). Les prix AliExpress et Cdiscount cités par Touslesprix ne sont pas utilisés." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur les prix Primark, Pearl et Touslesprix.",
      "Lot de ceintures : matières, tailles, longueurs et répartition des modèles ne sont pas indiqués. « Destinées aux jeunes filles » peut désigner des adolescentes ou des enfants : à faire préciser avant achat.",
      "Destockplus n'indique ni HT ni TTC sur les lots de ceintures et de semelles, ni de date de publication. La note du vendeur Soldeo est de 2,5/5.",
      "La boutique Soldeo compte 55 annonces : seule la page 1 (30 annonces) a été lue.",
      "Chaussettes de Pilates : la fiche Alibaba n'a pas été ouverte (les fiches renvoyaient souvent une page vide lors des recherches précédentes) ; le prix vient de la liste. Port Chine → France estimé à 15 € (confiance faible).",
      "Chaussettes d'hiver doublées sherpa écartées sans fiche : prix fournisseur lisibles sur Accio (0,58 à 2,19 $ la paire) mais aucun prix concurrent français lisible ce jour.",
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
    {
      ref: "destockplus-soldeo",
      name: "Soldeo (soldeur, vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes:
        "Soldeur installé ZI Gibraltar à Prades (66), inscrit sur Destockplus depuis le 18/02/2015, note 2,5/5. Lots d'articles neufs à prix fixe, livraison en point relais dans toute la France ou retrait sur place. Contact par la messagerie du site. HT ou TTC rarement précisé.",
    },
  ],
  items: [
    {
      ref: "2026-12-07-lot-50-ceintures-fantaisie",
      name: "Lot de 50 ceintures fantaisie neuves (déstockage)",
      category: "Accessoires de mode",
      verdict: "a_tester",
      supplier_ref: "destockplus-soldeo",
      supplier_name: "Soldeo, Prades (66) (Destockplus)",
      supplier_url: BELTS_50,
      reference_image_url: null,
      reference_image_note: null,
      // 20 € le lot de 50 ceintures
      unit_price_min_cents: 40,
      unit_price_max_cents: 40,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 50,
      test_quantity: 50,
      inbound_shipping_cents: 490,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Lot de 50 ceintures « fantaisies » de styles et coloris divers, chaque article neuf, étiqueté et/ou emballé, vendu 20 € + 4,90 € de port (point relais, toute la France) par le soldeur de Prades déjà repéré le 06/12. Revient ≈ 0,50 € pièce, 24,90 € le test, sans douane. Idée de vente : lots de 2 ou 3 ceintures assorties vers 8 €, ou ceinture seule pour les plus belles pièces. Le même vendeur propose 75 ceintures pour 30 € + 6,40 € (hors plafond).",
      characteristics: [
        { label: "État", value: "Neuf, étiqueté et/ou emballé (annonce)", status: "confirme" },
        { label: "Nombre de pièces", value: "50 (annonce)", status: "confirme" },
        { label: "Style", value: "Ceintures fantaisie, styles et coloris divers (annonce)", status: "confirme" },
        { label: "Public visé", value: "« Jeunes filles » (annonce) : âge et tailles non précisés", status: "non_verifie" },
        { label: "Matières", value: "Non affichées", status: "non_verifie" },
        { label: "Longueurs et largeurs", value: "Non affichées", status: "non_verifie" },
        { label: "Marques", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "Quantité non affichée ; annonce non datée.",
      competition: [
        {
          label: "Primark France : ceinture fine à boucle ovale",
          url: PRIMARK_BELTS,
          price_cents: 400,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Modèles du lot inconnus : même gamme fantaisie, pas le même produit.",
        },
        {
          label: "Primark France : lot de 2 ceintures skinny en simili cuir",
          url: PRIMARK_BELTS,
          price_cents: 350,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Primark France : ceinture à boucle carrée imitation croco",
          url: PRIMARK_BELTS,
          price_cents: 600,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Primark France : ceinture fine en chaîne à strass",
          url: PRIMARK_BELTS,
          price_cents: 900,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Primark France : ceinture taille large à clous",
          url: PRIMARK_BELTS,
          price_cents: 1400,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
      ],
      analysis: {
        potential:
          "Revient ≈ 0,50 € pièce. En lots de 2 ou 3 ceintures vendus vers 8 €, les 50 pièces donneraient ≈ 16 à 25 lots, soit ≈ 130 à 200 € de chiffre d'affaires pour 24,90 € (estimation, dépend des modèles réels et de la demande Vinted, non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Primark consacre au moins deux pages aux ceintures femme fantaisie, signe d'une demande régulière pour ce type d'accessoire.",
        positioning: "Les ceintures fantaisie neuves valent 3,50 à 6 € chez Primark : une ceinture seule au-dessus de 8 € est peu probable, d'où la vente en lots.",
        seasonality: "Toute l'année ; un lot assorti peut servir de petit cadeau en décembre.",
        score: 3,
      },
      risks: [
        HT_RISK,
        "Annonce « destinées aux jeunes filles » : demandez au vendeur l'âge visé et les tailles. N'achetez pas si ce sont des tailles enfant, et n'annoncez jamais un usage pour enfant.",
        "Vérifiez à réception qu'aucune boucle ne porte une marque ou un logo sous licence : en cas de doute, ne vendez pas la pièce (contrefaçon).",
        "Boucles métalliques fantaisie : composition inconnue ; ne revendiquez aucune propriété (sans nickel, hypoallergénique…).",
        "Note du vendeur 2,5/5 : payez par un moyen qui permet un recours et demandez une photo du lot avant de commander.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : 50 ceintures divers fashion (Soldeo)", url: BELTS_50, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Destockplus : boutique Soldeo", url: SOLDEO_SHOP, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Primark France : ceintures femme", url: PRIMARK_BELTS, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale:
          "Vendre en lots de 2 ou 3 ceintures vers 8 € (plancher du projet), face aux ceintures Primark de 3,50 à 6 €. Prix à fixer à réception selon les modèles. Avant de commander : demander si le prix est TTC, l'âge visé et un envoi groupé avec le lot d'accessoires cheveux du même vendeur.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot de ceintures fantaisie neuves",
        description:
          "Lot de ceintures fantaisie neuves, avec étiquette ou emballage.\n\nArticles neufs, vendus par un professionnel.\n\nNombre de ceintures : [à préciser]\nMatière : [à vérifier à réception]\nLongueur : [à mesurer à réception]\nLargeur : [à mesurer à réception]\nCouleurs : [à préciser]\n\nEnvoi rapide.",
        features: ["Neuf avec étiquette ou emballage"],
        keywords: ["lot ceintures", "ceinture femme", "ceinture fantaisie", "ceinture fine", "accessoire mode"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-07-lot-100-paires-semelles",
      name: "Lot de 100 paires de semelles de chaussures (déstockage)",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "destockplus-soldeo",
      supplier_name: "Soldeo, Prades (66) (Destockplus)",
      supplier_url: INSOLES_100,
      reference_image_url: null,
      reference_image_note: null,
      // 25 € le lot de 100 paires
      unit_price_min_cents: 25,
      unit_price_max_cents: 25,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 100,
      test_quantity: 100,
      inbound_shipping_cents: 490,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Lot de 100 paires de semelles de tailles diverses, neuves, étiquetées et emballées selon l'annonce, vendu 25 € + 4,90 € de port par le même soldeur. Revient ≈ 0,30 € la paire, 29,90 € le test. Déconseillé : type de semelle, matière et répartition des pointures inconnus, demande sur Vinted non mesurée pour un article d'usage que les acheteurs prennent plutôt en grande surface (4,99 € chez Auchan), et risque de semelles orthopédiques, qui relèvent des dispositifs médicaux. Le test consommerait à lui seul le plafond de 30 €.",
      characteristics: [
        { label: "État", value: "Neuf, étiqueté et emballé (annonce)", status: "confirme" },
        { label: "Nombre de paires", value: "100 (annonce)", status: "confirme" },
        { label: "Pointures", value: "Diverses (annonce), répartition non affichée", status: "non_verifie" },
        { label: "Type et matière", value: "Non affichés", status: "non_verifie" },
      ],
      availability: "Quantité non affichée ; annonce non datée.",
      competition: [
        {
          label: "Pearl : 3 paires de semelles confort amorti mousse (36 à 38)",
          url: PEARL_INSOLES,
          price_cents: 1995,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "EVA et velours ; type du lot inconnu.",
        },
        {
          label: "Auchan : Sensly semelles à découper isolantes 36/46",
          url: AUCHAN_INSOLES,
          price_cents: 499,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Textile et polyester ; nombre de paires non indiqué.",
        },
      ],
      analysis: {
        potential: "Non évaluable : contenu inconnu. Marge unitaire théorique large, mais revente lente probable.",
        demand: "Non mesurée ; article d'usage peu recherché d'occasion comme neuf sur une plateforme de mode (hypothèse, confiance faible).",
        positioning: "Face à des semelles à 4,99 € en grande surface, seule une vente en lot de plusieurs paires d'une même pointure aurait un sens.",
        seasonality: "Toute l'année ; semelles isolantes plutôt en hiver.",
        score: 1,
      },
      risks: [
        "Test à 29,90 € : tout le plafond de 30 € pour un seul lot au contenu inconnu.",
        HT_RISK,
        "Des semelles orthopédiques ou correctrices relèveraient de la réglementation des dispositifs médicaux : à exclure de la revente.",
        "Pointures dispersées : une partie du lot peut rester invendable.",
      ],
      sources: [
        { label: "Destockplus : 100 paires de semelles diverses (Soldeo)", url: INSOLES_100, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Pearl : 3 paires de semelles confort 19,95 €", url: PEARL_INSOLES, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Auchan : Sensly semelles à découper 4,99 €", url: AUCHAN_INSOLES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : contenu inconnu et demande non mesurée pour un test qui prend tout le budget.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-07-chaussettes-pilates-antiderapantes",
      name: "Chaussettes de Pilates antidérapantes",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Zhuji Jiahe Import And Export Co., Ltd. (Alibaba)",
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 58,
      unit_price_max_cents: 92,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 5,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (5 × 0,92 € + 15 € de port estimé)
      customs_duty_cents: 892,
      description:
        "Chaussettes de yoga et de Pilates personnalisables, 0,58 à 0,9206 € la paire, minimum 2 paires, ventes non indiquées (liste Alibaba en euros, offre n° 1601517757915, sans lien direct lu). Revient estimé ≈ 5,70 € la paire pour 5 paires. Une autre offre (chaussettes Pilates avec nœud, 1,39 €, 11 212 vendues) exige 50 paires : test à ≈ 69,50 € hors port, hors budget. Déconseillé : des lots de 3 paires de chaussettes de Pilates sont vendus 4,99 € en France (≈ 1,66 € la paire).",
      characteristics: [
        { label: "Usage", value: "Yoga et Pilates (titre de l'annonce)", status: "confirme" },
        { label: "Semelle antidérapante", value: "Non lue sur la liste pour cette offre", status: "non_verifie" },
        { label: "Composition", value: "Non affichée", status: "non_verifie" },
        { label: "Pointures", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "Ventes non indiquées sur la liste Alibaba au 07/12/2026.",
      competition: [
        {
          label: "Touslesprix : Hilvard chaussettes de yoga et Pilates, 3 paires (2echoix)",
          url: TOUSLESPRIX_PILATES,
          price_cents: 499,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit voisin, pas le même modèle.",
        },
        {
          label: "Touslesprix : chaussettes femme yoga et Pilates (2 marchands)",
          url: TOUSLESPRIX_PILATES,
          price_cents: 1299,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Nombre de paires non précisé.",
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 5,70 € la paire, plus de trois fois le prix d'une paire dans un lot vendu en France.",
        demand: "Non mesurée. Produit très présent en ligne (333 offres chez Touslesprix), donc très concurrencé.",
        positioning: "Aucune place au-dessus de 8 € pour une paire sans marque.",
        seasonality: "Toute l'année, pic probable en janvier (bonnes résolutions), non mesuré.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par les lots à moins de 2 € la paire.",
        "N'annoncez aucune propriété antidérapante ou de maintien non vérifiée.",
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Alibaba : socquettes (offre Zhuji Jiahe)", url: ALIBABA_SOCKS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Touslesprix : chaussettes Pilates", url: TOUSLESPRIX_PILATES, kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le coût de revient dépasse le prix de vente constaté en France.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
