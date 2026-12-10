import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 10/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 09/12 : petits lots de déstockage vendus depuis la France
 * sur Destockplus (pas de douane), trouvés par recherche web « destockplus lot … ».
 */
const AT = "2026-12-10T05:45:00.000Z";

const TEXTILE_RISK =
  "Textile, chaussure ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : il faudrait alors ajouter 20 % de TVA. À demander au vendeur avant de commander.";

const OLD_AD_RISK =
  "L'annonce n'est pas datée et le vendeur est inscrit depuis plus de dix ans : le stock peut avoir disparu. Demandez une confirmation de disponibilité avant de payer.";

const PASHMINA = "https://www.destockplus.com/acheter/c-327031-etoles-pashmina.html";
const RINGS = "https://www.destockplus.com/acheter/c-540186-lots-de-bagues-acier-inoxydable.html";
const BAMBOO = "https://www.destockplus.com/acheter/c-883224-vends-un-lot-d-etoles-en-fibre.html";
const SLIPPERS = "https://www.destockplus.com/acheter/c-865645-chaussons-femme-fourres-taille.html";
const TLP_CACHEMIRE = "https://www.touslesprix.com/achat,etole-cachemire.html";
const ND_PASHMINA = "https://www.natureetdecouvertes.com/mode/mode/echarpes-foulards-cheches/etole-pashmina-femme-gris-argente-97168690";
const CA_CACHEMIRE = "https://www.c-and-a.com/be/fr/shop/foulard-en-cachemire-2261194/1";
const HDOR_RINGS = "https://www.histoiredor.com/fr_FR/c/bagues/facette/acier/?pmax=100&pmin=0";

export const BATCH_2026_12_10: ResearchBatch = {
  run: {
    ref: "2026-12-10-planifie",
    title: "Recherche planifiée : étoles pashmina, bagues acier, étoles bambou et chaussons fourrés",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-10T05:32:00.000Z",
    finished_at: "2026-12-10T06:10:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : petits lots de déstockage sur Destockplus vendus depuis la France (pas de douane). Pistes étudiées : étoles « pashmina » (Avignon), lots de bagues en acier (Eure), lot de 77 étoles en fibre de bambou (Loiret), lot de 48 paires de chaussons fourrés femme (Seine-Saint-Denis). Écartés sans fiche : pinces à cheveux par 12 (trop proches des accessoires cheveux déjà étudiés, prix conseillé du vendeur de 1 à 3 € pièce), trousse de toilette PU « thème Paris » à 2,50 € (unité et dimensions inconnues), porte-clés boussole par 12 (revente très inférieure à 8 €), pochettes de soirée (4 pièces, ni matière ni dimensions), sacs en jute anses bambou (1 500 pièces pour 750 €, vendeur en Espagne noté 2/5), chaussons peluche (vendeur en Tunisie, aucun prix).",
    summary:
      "4 produits étudiés, 2 à tester (candidats faibles et conditionnels), 2 déconseillés. Meilleur candidat : les étoles « pashmina » à 3,90 € HT pièce (4,68 € TTC), soit ≈ 29,40 € pour un test de 5 avec un port estimé à 6 €. La composition annoncée (70 % cachemire, 30 % soie) est invraisemblable à ce prix et ne doit pas apparaître dans l'annonce ; vendue vers 10 € sous des étoles « pashmina » de marketplace à 12–17 €, la marge brute serait ≈ 4 € pièce. Deuxième piste, très bon marché : des bagues en acier à 0,30 € (unité ambiguë), test de 10 ≈ 8 € port estimé compris, à revendre par lots de 3 vers 8 €. Déconseillés : les étoles en bambou (lot entier de 77 à 460 €) et les chaussons fourrés (lot unique de 48 paires ≈ 98 € TTC avec port).",
    sources_checked: [
      { url: PASHMINA, label: "Destockplus : étoles pashmina (Elephant-tree)", result: "lu" },
      { url: RINGS, label: "Destockplus : lots de bagues acier inoxydable (cmode)", result: "lu", note: "Prix « 0,30 € » TTC, « prix de base de ce lot », unité non précisée." },
      { url: BAMBOO, label: "Destockplus : lot de 77 étoles en fibre de bambou (jcb)", result: "lu" },
      { url: SLIPPERS, label: "Destockplus : chaussons femme fourrés 36-41 (Bhmaisonéa)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-494631-lot-de-12-pinces-a-cheveux-marrons.html", label: "Destockplus : lot de 12 pinces à cheveux marrons", result: "lu", note: "7,20 € le lot, prix conseillé 2,50 à 3 € pièce : écarté." },
      { url: "https://www.destockplus.com/acheter/c-494339-lot-de-12-pinces-cheveux-noires.html", label: "Destockplus : lot de 12 pinces cheveux noires", result: "lu", note: "5,40 € le lot, prix conseillé « à partir de 1 € » : écarté." },
      { url: "https://www.destockplus.com/acheter/c-834189-trousse-de-toilette-petit-modele.html", label: "Destockplus : trousse de toilette petit modèle", result: "lu", note: "2,50 €, unité et dimensions non indiquées : écarté." },
      { url: "https://www.destockplus.com/acheter/c-585721-lot-12-porte-cles-boussole.html", label: "Destockplus : lot de 12 porte-clés boussole", result: "lu", note: "2,67 € HT le lot de 12 : revente bien sous 8 €, écarté." },
      { url: "https://www.destockplus.com/acheter/c-406651-pochette-de-soiree.html", label: "Destockplus : pochette de soirée", result: "lu", note: "6 €, 4 pièces, ni matière ni dimensions : écarté." },
      { url: "https://www.destockplus.com/acheter/c-672318-liquidation-sacs-jute-ecologiques.html", label: "Destockplus : sacs jute anses bambou", result: "lu", note: "750 € pour 1 500 pièces, vendeur en Espagne : écarté." },
      { url: "https://www.destockplus.com/acheter/c-863934-chausson-femme-peluche.html", label: "Destockplus : chausson femme peluche", result: "lu", note: "Aucun prix, vendeur en Tunisie : écarté." },
      { url: TLP_CACHEMIRE, label: "Touslesprix : étoles cachemire (comparateur)", result: "lu" },
      { url: ND_PASHMINA, label: "Nature & Découvertes : étole pashmina femme gris argenté", result: "partiel", note: "Aucun prix affiché ce jour." },
      { url: CA_CACHEMIRE, label: "C&A Belgique : foulard en cachemire", result: "lu", note: "79,99 €, composition non affichée." },
      { url: HDOR_RINGS, label: "Histoire d'Or : bagues acier jusqu'à 100 €", result: "lu" },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet). Les prix AliExpress ou Joom n'apparaissent que cités par le comparateur Touslesprix." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur Touslesprix (offres Joom citées), C&A et Histoire d'Or, aucun n'étant le même produit.",
      "Aucun des quatre vendeurs n'affiche de frais de port pour une petite quantité (sauf les étoles bambou, port France inclus pour le lot entier) : ils sont estimés (6 € pour 5 étoles, 5 € pour 10 bagues, 12 € pour 48 paires de chaussons). Confiance faible : demandez un devis avant toute commande.",
      "Aucun vendeur n'indique de minimum de commande. Les tests proposés supposent qu'ils acceptent de petites quantités.",
      "Les annonces Destockplus ne sont pas datées ; plusieurs vendeurs sont inscrits depuis 2010. Les notes des vendeurs vont de 2,3 à 3,4 sur 5.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-elephant-tree",
      name: "Elephant-tree (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Avignon (84000), inscrit le 22/03/2010, note 3,4/5. Prix HT à la pièce, port et minimum non affichés.",
    },
    {
      ref: "destockplus-cmode",
      name: "cmode (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Importateur de bijoux fantaisie depuis 2005 à Verneuil-sur-Avre (27130), inscrit le 02/12/2010, note 3,3/5. Port offert au-delà de 150 € de commande, non chiffré en dessous.",
    },
    {
      ref: "destockplus-jcb",
      name: "jcb (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 77,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Particulier ou exposant de marché de Noël à Saint-Ay (45130), inscrit le 25/02/2016, note 2,9/5. Lot vendu entier, port France inclus.",
    },
    {
      ref: "destockplus-bhmaisonea",
      name: "Bhmaisonéa / BH Import Export (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 48,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Grossiste à Aubervilliers (93300), inscrit le 05/01/2017, note 2,3/5. Colis de 48 paires, port non compris et non chiffré.",
    },
  ],
  items: [
    {
      ref: "2026-12-10-etole-pashmina",
      name: "Étole « pashmina » unie, 10 coloris (composition annoncée non crédible)",
      category: "Écharpes et étoles",
      verdict: "a_tester",
      supplier_ref: "destockplus-elephant-tree",
      supplier_name: "Elephant-tree, Avignon (84) (Destockplus)",
      supplier_url: PASHMINA,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 3,90 € HT la pièce ; + 20 % de TVA = 4,68 € TTC
      unit_price_min_cents: 468,
      unit_price_max_cents: 468,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Étoles « pashmina » vendues à la pièce, 3,90 € HT (4,68 € TTC), 10 coloris et d'autres sur demande ; quantité « à définir ». Composition annoncée « 70 % cashmere 30 % soie », invraisemblable à ce prix (les foulards en cachemire de grande enseigne dépassent 70 €) : à traiter comme inconnue. Test proposé : 5 pièces + port estimé 6 € ≈ 29,40 €. Revient ≈ 5,88 € pièce.",
      characteristics: [
        { label: "Prix", value: "3,90 € HT la pièce (annonce)", status: "confirme" },
        { label: "Coloris", value: "10 coloris, autres sur demande (annonce)", status: "confirme" },
        { label: "Composition", value: "« 70 % cashmere 30 % soie » annoncé, non crédible à 3,90 €", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
        { label: "État", value: "Non indiqué (« très belle qualité » selon le vendeur)", status: "non_verifie" },
      ],
      availability: "Quantité « à définir » ; annonce non datée, vendeur inscrit en 2010.",
      competition: [
        {
          label: "Touslesprix : étoles « pashmina cachemire » vendues sur Joom",
          url: TLP_CACHEMIRE,
          price_cents: 1234,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Offres Joom de 12,34 à 17,07 € pour des étoles « pashmina » dites cachemire, composition réelle inconnue : repère de prix, pas le même produit.",
        },
        {
          label: "C&A Belgique : foulard en cachemire",
          url: CA_CACHEMIRE,
          price_cents: 7999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Vrai cachemire de grande enseigne : montre que 3,90 € HT ne peut pas être du cachemire.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 5,88 € pièce pour 5. Vendue vers 10 €, le test rapporterait ≈ 50 € de chiffre d'affaires pour ≈ 29,40 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. L'étole est un cadeau courant en décembre et un accessoire d'hiver.",
        positioning: "Sous les étoles « pashmina » de marketplace à 12–17 €, vendue comme étole unie sans argument de matière.",
        seasonality: "Automne-hiver et cadeaux de fin d'année ; en commandant le 10/12, la vente se fera surtout en janvier.",
        score: 2,
      },
      risks: [
        "Composition invraisemblable : n'écrivez jamais « cachemire », « pashmina » au sens de la laine ni « soie » dans l'annonce. Recopiez seulement l'étiquette reçue.",
        "Le test ≈ 29,40 € dépend d'un port de 6 € au plus et d'une vente à la pièce : demandez un devis pour 5 pièces avant de payer.",
        "Dimensions inconnues : une petite étole se vend mal ; demandez-les avec une photo.",
        OLD_AD_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : étoles pashmina (Elephant-tree)", url: PASHMINA, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Touslesprix : étoles cachemire (Joom 12–17 €)", url: TLP_CACHEMIRE, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "C&A Belgique : foulard en cachemire 79,99 €", url: CA_CACHEMIRE, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : étole pashmina (prix non affiché)", url: ND_PASHMINA, kind: "concurrence", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 10 €, sous les étoles de marketplace à 12–17 €, puisque la matière n'est pas confirmée et que l'article n'a pas de marque.",
        manual_price_cents: null,
      },
      listing: {
        title: "Étole unie douce, grande écharpe, neuve",
        description:
          "Étole unie, à porter en écharpe ou sur les épaules.\n\nArticle neuf, vendu par un professionnel.\n\nComposition : [à vérifier sur l'étiquette à réception]\nCouleur : [à préciser à réception]\nDimensions : [à mesurer à réception]\n\nEnvoi rapide.",
        features: ["Unie", "Plusieurs coloris"],
        keywords: ["étole", "écharpe femme", "étole unie", "châle", "foulard hiver"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-10-bagues-acier-lot",
      name: "Bagues fantaisie en acier, vendues par lots de 10",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "destockplus-cmode",
      supplier_name: "cmode, Verneuil-sur-Avre (27) (Destockplus)",
      supplier_url: RINGS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : « 0,30 € » TTC, « prix de base de ce lot », unité non précisée. Lecture retenue : 0,30 € la bague.
      unit_price_min_cents: 30,
      unit_price_max_cents: 30,
      price_status: "estime",
      price_observed_at: AT,
      moq: null,
      test_quantity: 10,
      inbound_shipping_cents: 500,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Bagues annoncées en acier inoxydable, vendues par lots de 10 ; 1 000 pièces affichées. Prix « 0,30 € » TTC hors port, « prix de base de ce lot », sans unité : la lecture retenue est 0,30 € la bague (si c'est le lot de 10, le test coûte encore moins). Port offert au-delà de 150 €, non chiffré en dessous. Test proposé : 10 bagues + port estimé 5 € ≈ 8 €. À revendre par lots de 3 vers 8 €.",
      characteristics: [
        { label: "Matière", value: "« Acier inoxydable » dans le titre seulement", status: "non_verifie" },
        { label: "Conditionnement", value: "Lots de 10 articles (annonce)", status: "confirme" },
        { label: "Prix", value: "0,30 € TTC, unité non précisée", status: "non_verifie" },
        { label: "Modèles et tailles", value: "Non indiqués", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "1 000 pièces affichées ; annonce non datée.",
      competition: [
        {
          label: "Histoire d'Or : bagues en acier dès 19 €",
          url: HDOR_RINGS,
          price_cents: 1900,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Bijouterie de marque (Ivy, Alissen, Fiora en acier jaune) : plafond de prix, sans rapport avec des bagues de grossiste.",
        },
      ],
      analysis: {
        potential:
          "Faible mais test presque sans risque : ≈ 8 € pour 10 bagues, revient ≈ 0,80 € pièce. Trois lots de 3 vendus 8 € rapporteraient ≈ 24 € (estimation).",
        demand: "Non mesurée. Les bagues fantaisie sans marque sont très nombreuses et bon marché ; un lot assorti se vend mieux qu'une bague seule.",
        positioning: "Lot de 3 bagues assorties vers 8 €, très loin des bagues de bijouterie en acier à 19 € et plus.",
        seasonality: "Toute l'année ; cadeaux de fin d'année et Saint-Valentin.",
        score: 1,
      },
      risks: [
        "Prix ambigu : faites confirmer par écrit le prix d'un lot de 10 et le port avant de payer.",
        "Modèles et tailles inconnus : demandez une photo du lot exact. Un lot de tailles identiques se vend mal.",
        "Bijoux en contact avec la peau : la réglementation limite le nickel libéré (REACH). N'écrivez jamais « hypoallergénique », « sans nickel » ni « inoxydable » sans document du fournisseur.",
        "Revente par lots de 3 à 8 € : le colis Vinted et l'emballage pèsent lourd sur une marge de quelques euros.",
      ],
      sources: [
        { label: "Destockplus : lots de bagues acier inoxydable (cmode)", url: RINGS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Histoire d'Or : bagues acier dès 19 €", url: HDOR_RINGS, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre en lot de 3 vers 8 € (plancher du projet) : une bague seule sans marque ne se vendrait pas 8 €.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot de 3 bagues fantaisie, neuves",
        description:
          "Lot de 3 bagues fantaisie assorties.\n\nArticles neufs, vendus par un professionnel.\n\nMatière : [à vérifier à réception]\nTaille : [à mesurer à réception]\n\nEnvoi rapide et soigné.",
        features: ["Lot de 3"],
        keywords: ["bague", "lot de bagues", "bague fantaisie", "bijoux femme", "bague acier"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-10-etoles-bambou-lot-77",
      name: "Grandes étoles en fibre de bambou 74 × 186 cm (lot de 77)",
      category: "Écharpes et étoles",
      verdict: "deconseille",
      supplier_ref: "destockplus-jcb",
      supplier_name: "jcb, Saint-Ay (45) (Destockplus)",
      supplier_url: BAMBOO,
      reference_image_url: null,
      reference_image_note: null,
      // 460 € le lot de 77, port France inclus, soit ≈ 5,97 € l'unité
      unit_price_min_cents: 597,
      unit_price_max_cents: 597,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 77,
      test_quantity: 77,
      inbound_shipping_cents: 0,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Lot de 77 grandes étoles 74 × 186 cm hors franges, sept couleurs, matière annoncée « fibre de bambou », vendu entier 460 € port France inclus (≈ 5,97 € pièce, HT ou TTC non précisé). Le vendeur les vendait 25 € pièce sur un marché de Noël. Test minimum = lot entier, hors budget de 30 € et du budget total de 100 €.",
      characteristics: [
        { label: "Dimensions", value: "74 × 186 cm hors franges (annonce)", status: "confirme" },
        { label: "Coloris", value: "Sept couleurs (annonce)", status: "confirme" },
        { label: "Matière", value: "« Fibre de bambou » (titre), composition exacte non indiquée", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "77 pièces, vendues en un seul lot.",
      competition: [],
      analysis: {
        potential: "Le prix unitaire serait intéressant (≈ 6 €), mais le lot entier coûte 460 €.",
        demand: "Non mesurée. Le prix de 25 € cité vient du vendeur, sur un marché de Noël, pas du marché en ligne.",
        positioning: "À revoir seulement si le vendeur accepte de vendre 4 ou 5 pièces.",
        seasonality: "Toute l'année pour une étole légère ; cadeaux de fin d'année.",
        score: 1,
      },
      risks: [
        "Lot vendu entier : 460 €, hors budget.",
        "« Fibre de bambou » désigne souvent une viscose : n'écrivez pas « bambou » sans étiquette.",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de 77 étoles en fibre de bambou (jcb)", url: BAMBOO, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : lot entier à 460 €, très au-dessus du plafond de test de 30 €.",
        manual_price_cents: null,
      },
      listing: {},
      notes: "Piste à relancer : demander au vendeur s'il vend 5 étoles à l'unité.",
    },
    {
      ref: "2026-12-10-chaussons-fourres-femme-48",
      name: "Chaussons femme fourrés, tailles 36 à 41, 3 coloris (colis de 48 paires)",
      category: "Chaussures",
      verdict: "deconseille",
      supplier_ref: "destockplus-bhmaisonea",
      supplier_name: "Bhmaisonéa, Aubervilliers (93) (Destockplus)",
      supplier_url: SLIPPERS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 1,50 € HT (TVA 20 % en sus), soit 1,80 € TTC la paire
      unit_price_min_cents: 180,
      unit_price_max_cents: 180,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 48,
      test_quantity: 48,
      inbound_shipping_cents: 1200,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Chaussons femme fourrés, référence 0311, colis de 48 paires du 36 au 41, 3 coloris mélangés, vendu en un seul lot. 1,50 € HT la paire (1,80 € TTC), port non compris et non chiffré. Test minimum = colis entier ≈ 86,40 € TTC + port estimé 12 € ≈ 98 € : hors plafond.",
      characteristics: [
        { label: "Tailles", value: "36 à 41 mélangées (annonce)", status: "confirme" },
        { label: "Coloris", value: "3 coloris mélangés (annonce)", status: "confirme" },
        { label: "Doublure", value: "Fourrée (annonce), matière non indiquée", status: "non_verifie" },
        { label: "Répartition des tailles", value: "Non indiquée", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "48 paires, vendues en un seul colis ; annonce non datée.",
      competition: [],
      analysis: {
        potential: "Prix unitaire très bas, mais le colis entier dépasse trois fois le plafond de test.",
        demand: "Non mesurée. Saison favorable (hiver), mais tailles et coloris imposés par le colis.",
        positioning: "À revoir seulement si le vendeur vend 6 paires.",
        seasonality: "Automne-hiver, cadeaux de fin d'année.",
        score: 1,
      },
      risks: [
        "Colis indivisible de 48 paires ≈ 98 € avec le port estimé : hors plafond de 30 € et proche du budget total de 100 €.",
        "Répartition des tailles inconnue : risque de stock invendable dans les tailles extrêmes.",
        "Note du vendeur 2,3/5.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : chaussons femme fourrés 36-41 (Bhmaisonéa)", url: SLIPPERS, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : colis indivisible de 48 paires, au-dessus du plafond de test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
