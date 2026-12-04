import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 04/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 */
const AT = "2026-12-04T05:55:00.000Z";

const IMPORT_RISK =
  "Frais d'import estimés : TVA à l'importation 20 % (non récupérable en franchise de TVA) + droit forfaitaire 3 € et frais de traitement 2 € par catégorie d'article et par colis (douane.gouv.fr). Le régime exact d'un achat professionnel sur Alibaba reste à confirmer au moment de la commande.";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles (Refashion) avant de vendre en volume.";

const PRICE_EUR_NOTE =
  "Prix affiché en euros par la version française d'Alibaba (conversion faite par le site) : le montant réel est fixé au panier.";

const SHIPPING_RISK =
  "Frais de port Chine → France non affichés : estimés à 15 € pour un petit colis (confiance faible). C'est ce poste qui limite la taille du test sous 30 €.";

const DOUANE_SOURCE = {
  label: "Douane : petits colis",
  url: "https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne",
  kind: "reglementation" as const,
  observed_at: AT,
  status: "lu" as const,
};

export const BATCH_2026_12_04: ResearchBatch = {
  run: {
    ref: "2026-12-04-planifie",
    title: "Recherche planifiée : cache-oreilles, tour de cou polaire, écharpe, pochette à câbles et chaussettes de Noël",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-04T05:32:00.000Z",
    finished_at: "2026-12-04T06:35:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Pistes étudiées : cache-oreilles pliable, tour de cou en polaire, écharpe triangulaire en maille, pochette de rangement pour câbles, chaussettes de Noël pour adulte.",
    summary:
      "5 produits étudiés, 1 seul à tester. Candidat : le cache-oreilles pliable pour femme (1,13 € pièce, minimum 2, 122 ventes, prix lu mot à mot) ; un test de 5 pièces revient à environ 29,80 € tout compris, soit ≈ 5,96 € pièce, sans aucun concurrent identique lisible (seul repère : un cache-oreilles de marque Barts à 34,95 €). 4 produits déconseillés, chacun pour une raison lue sur une page : tour de cou (C&A vend des tours de cou neufs à 7,99 €, sous le plancher de 8 €), écharpe triangulaire (le test minimal dépasse 30 € : ≈ 36,30 €), pochette à câbles (seule offre lisible : minimum 200 pièces) et chaussettes de Noël (C&A vend le lot de 3 paires à 7,99 €). Les frais de port depuis la Chine ne sont affichés nulle part : ils sont estimés.",
    sources_checked: [
      { url: "https://french.alibaba.com/g/hamburger-earmuffs.html", label: "Alibaba : cache-oreilles pliables", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre retenue), seconde moitié via un résumé automatique." },
      { url: "https://french.alibaba.com/g/warm-ear-protector.html", label: "Alibaba : protège-oreilles d'hiver", result: "partiel", note: "Même liste que la page précédente ; seconde moitié résumée." },
      { url: "https://french.alibaba.com/f/guetres.html", label: "Alibaba : tours de cou / guêtres", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre citée), seconde moitié résumée." },
      { url: "https://french.alibaba.com/products/snood-neck-scarf.html", label: "Alibaba : snoods", result: "lu", note: "4 offres seulement, aucune en maille ou polaire avec matière affichée." },
      { url: "https://french.alibaba.com/g/snood-neck-scarf.html", label: "Alibaba : snoods (liste /g/)", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://french.alibaba.com/g/infinity-snood.html", label: "Alibaba : snoods infinis", result: "bloque", note: "Page d'erreur 404." },
      { url: "https://french.alibaba.com/g/vertical-stripe-knit-scarf.html", label: "Alibaba : écharpes en maille", result: "partiel", note: "Première moitié lue mot à mot (dont l'offre retenue), seconde moitié résumée." },
      { url: "https://french.alibaba.com/g/loop-scarf.html", label: "Alibaba : écharpes boucle", result: "partiel", note: "Surtout des hijabs et châles en viscose ; aucune écharpe en maille retenue." },
      { url: "https://french.alibaba.com/g/electronic-organiser.html", label: "Alibaba : organiseurs électroniques", result: "partiel", note: "Ne contient que des sacs à dos et sacs de voyage, aucune pochette." },
      { url: "https://french.alibaba.com/products/cable-organizer-bag.html", label: "Alibaba : sacs organiseurs de câbles", result: "lu", note: "Uniquement des attaches et boîtes en plastique." },
      { url: "https://french.alibaba.com/products/travel-cable-organizer.html", label: "Alibaba : organiseurs de câbles de voyage", result: "lu", note: "Une seule pochette, en PU, minimum 200 pièces." },
      { url: "https://www.alibaba.com/showroom/cable-organizer-bag.html", label: "Alibaba (anglais) : sacs organiseurs de câbles", result: "bloque", note: "Erreur côté site." },
      { url: "https://french.alibaba.com/products/christmas-socks-adult.html", label: "Alibaba : chaussettes de Noël adulte", result: "lu", note: "Une seule offre avec fournisseur et lien (minimum 35 paires), prix en $US." },
      { url: "https://french.alibaba.com/g/christmas-socks.html", label: "Alibaba : chaussettes de Noël (liste /g/)", result: "bloque", note: "Page vide (contenu chargé en JavaScript)." },
      { url: "https://www.c-and-a.com/fr/fr/shop/tendance-snoods", label: "C&A : snoods et tours de cou", result: "lu" },
      { url: "https://www.c-and-a.com/be/fr/shop/tendance-chaussettes-de-noel", label: "C&A Belgique : chaussettes de Noël", result: "lu" },
      { url: "https://www.natureetdecouvertes.com/mode/chapeaux/bonnets-chapkas/cache-oreilles-femme-en-fausse-fourrure-leopard-barts-52169880", label: "Nature & Découvertes : cache-oreilles Barts", result: "lu", note: "Prix lu dans les métadonnées de la page." },
      { url: "https://www.ldlc.pro/fiche/PB00703396.html", label: "LDLC.pro : trousse Belkin Travel Tech Organiser", result: "lu" },
      { url: "https://www.pearl.fr/designation/pochette-de-rangement-pour-accessoires-electroniques", label: "Pearl : pochettes pour accessoires électroniques", result: "lu", note: "Liste de catégorie ; aucune pochette identique." },
      { url: "https://www.auchan.fr/pieces-echarpe-kaki-femme-pieces-pcjeslin/pr-94a398aa-57db-419d-94b5-358627d1eb53", label: "Auchan : écharpe Pieces", result: "partiel", note: "Prix masqué derrière un bouton : non relevé." },
      { url: "https://www.laredoute.fr/ppdp/prod-548860423.aspx", label: "La Redoute : snoods et écharpes (4 pages essayées)", result: "bloque", note: "Erreur côté site sur les 4 pages." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Decathlon, Action, Mango Outlet", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé.",
      "Aucune fiche produit Alibaba n'a été ouverte : photos, dimensions, poids et frais de port fournisseur n'ont pas été lus. Les données viennent des listes de résultats.",
      "Cache-oreilles : aucun concurrent identique lisible (La Redoute en erreur, Decathlon et Mango refusés) ; le prix de revente repose sur vos objectifs de marge.",
      "Frais de port Chine → France non affichés : estimés à 15 € par petit colis. Confiance faible. Vérifiez au panier.",
      "Chaussettes de Noël : prix d'enseigne relevé sur C&A Belgique (la page française n'a pas été trouvée) ; offre fournisseur en dollars seulement.",
      "Les offres lues seulement dans un résumé automatique n'ont pas été retenues.",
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
      ref: "2026-12-04-cache-oreilles-pliable",
      name: "Cache-oreilles d'hiver pliable pour femme",
      category: "Accessoires de mode",
      verdict: "a_tester",
      supplier_ref: "alibaba",
      supplier_name: "Dongyang Yixiancai Clothing Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/QICAIJI-Korean-Style-Winter-Ear-Muffs_1601571049380.html",
      reference_image_url: null,
      reference_image_note: "Photo fournisseur non lisible automatiquement : ouvrez le lien fournisseur et ajoutez-la dans le Photo Studio.",
      unit_price_min_cents: 113,
      unit_price_max_cents: 113,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 5,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (5 × 1,13 € + 15 € de port estimé)
      customs_duty_cents: 913,
      description:
        "Cache-oreilles d'hiver pliable pour femme, « de style coréen », présenté comme protégeant du froid et du vent. 1,13 € pièce, minimum 2 pièces, 122 ventes affichées sur Alibaba.",
      characteristics: [
        { label: "Pliable", value: "Oui (titre de l'annonce)", status: "confirme" },
        { label: "Public", value: "Femme (titre de l'annonce)", status: "confirme" },
        { label: "Matière", value: "Non lue mot à mot", status: "non_verifie" },
        { label: "Coloris", value: "Non affichés", status: "non_verifie" },
        { label: "Tour de tête", value: "Non affiché", status: "non_verifie" },
      ],
      availability: "122 ventes affichées sur la liste Alibaba au 04/12/2026 ; stock non affiché.",
      competition: [
        {
          label: "Nature & Découvertes (vendeur partenaire) : cache-oreilles femme en fausse fourrure léopard, marque Barts",
          url: "https://www.natureetdecouvertes.com/mode/chapeaux/bonnets-chapkas/cache-oreilles-femme-en-fausse-fourrure-leopard-barts-52169880",
          price_cents: 3495,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit de marque, polyester, motif léopard, taille unique. Repère de prix haut seulement.",
        },
      ],
      analysis: {
        potential:
          "Revient estimé ≈ 5,96 € pièce pour un test de 5 pièces. Palier standard calculé : 11,90 € pour ≈ 3,68 € de bénéfice net ; le palier compétitif (9,90 €) ne laisse que ≈ 1,92 €. Le port estimé pèse 3 € par pièce : une commande plus grosse ferait baisser le revient, mais sortirait du budget de test.",
        demand: "Volume modéré chez le fournisseur (122 ventes). Pleine saison en décembre, idée cadeau. Demande Vinted non mesurée.",
        positioning: "Cache-oreilles basique sans marque, très en dessous des modèles de marque (34,95 € chez Barts).",
        seasonality: "Novembre à février ; invendable au printemps.",
        score: 2,
      },
      risks: [
        "Saison courte : un délai de livraison de 2 à 3 semaines mange une partie de la saison. Commandez vite ou attendez l'automne prochain.",
        "Aucun prix d'enseigne identique relevé : regardez vous-même un cache-oreilles sans marque en grande surface avant de commander.",
        "Le titre fournisseur contient « QICAIJI », nom propre du vendeur : ne le reprenez pas dans l'annonce.",
        "Article pour femme adulte : n'annoncez pas d'usage pour enfant (règles de sécurité des articles pour enfants).",
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
        PRICE_EUR_NOTE,
      ],
      sources: [
        { label: "Alibaba : liste « protège-oreilles d'hiver »", url: "https://french.alibaba.com/g/warm-ear-protector.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Nature & Découvertes : cache-oreilles Barts 34,95 €", url: "https://www.natureetdecouvertes.com/mode/chapeaux/bonnets-chapkas/cache-oreilles-femme-en-fausse-fourrure-leopard-barts-52169880", kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "standard",
        rationale:
          "Aucun concurrent identique relevé : le prix vient de vos objectifs de marge. Le palier standard dépasse le plancher de 8 € visé sur Vinted et reste très en dessous des modèles de marque. Recalculez après avoir relevé un prix d'enseigne.",
        manual_price_cents: null,
      },
      listing: {
        title: "Cache-oreilles pliable femme, neuf",
        description:
          "Cache-oreilles d'hiver pliable, facile à glisser dans un sac.\n\nArticle neuf, vendu par un professionnel.\n\nMatière : [à lire sur l'étiquette à réception]\nCouleur : [à préciser à réception]\nTour de tête : [à mesurer à réception]\n\nEnvoi rapide et soigné.",
        features: ["Pliable", "Pour l'hiver"],
        keywords: ["cache-oreilles", "cache oreilles femme", "accessoire hiver", "cache-oreilles pliable", "idée cadeau"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-04-tour-de-cou-polaire",
      name: "Tour de cou en polaire, coupe-vent",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Guangzhou Fanpeng Commercial And Trading Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Thermal-Fleece-Neck-Warmer-Winter-Face_1601657995098.html",
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 155,
      unit_price_max_cents: 155,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 3,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (3 × 1,55 € + 15 € de port estimé)
      customs_duty_cents: 893,
      description:
        "Tour de cou thermique en polaire, coupe-vent et extensible, pour le ski, la randonnée et la moto. 1,55 € pièce (1,73 € avant remise de 11 %), minimum 2 pièces, 522 ventes affichées sur Alibaba. Déconseillé : C&A vend des tours de cou neufs à 7,99 €, sous le plancher de 8 €, et un test sous 30 € ne permet que 3 pièces, soit ≈ 9,50 € de revient par pièce.",
      characteristics: [
        { label: "Matière", value: "Polaire (titre de l'annonce)", status: "confirme" },
        { label: "Composition exacte", value: "Non affichée", status: "non_verifie" },
      ],
      availability: "522 ventes affichées sur la liste Alibaba au 04/12/2026.",
      competition: [
        {
          label: "C&A : « Tour de cou » (6 modèles, noir, crème, gris, beige)",
          url: "https://www.c-and-a.com/fr/fr/shop/tendance-snoods",
          price_cents: 799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même usage, matière non affichée sur la liste : pas forcément de la polaire.",
        },
      ],
      analysis: {
        potential: "Faible : revient ≈ 9,50 € sur un test de 3 pièces, au-dessus du prix d'un tour de cou neuf en enseigne (7,99 €).",
        demand: "Volume correct chez le fournisseur (522 ventes). Rayon très présent en enseigne et en magasin de sport.",
        positioning: "Impossible de se placer au-dessus de 8 € face aux enseignes avec un article basique.",
        seasonality: "Novembre à février.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par les enseignes (7,99 € chez C&A) : sous la fourchette 8 à 25 € visée.",
        "Les offres moins chères (0,54 € pièce) exigent 50 pièces minimum : hors budget de test.",
        IMPORT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « guêtres / tours de cou »", url: "https://french.alibaba.com/f/guetres.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "C&A : tours de cou 7,99 €", url: "https://www.c-and-a.com/fr/fr/shop/tendance-snoods", kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le prix d'enseigne (7,99 €) est sous le revient estimé d'un petit test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-04-echarpe-triangulaire-maille",
      name: "Écharpe triangulaire longue en maille pour femme",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Tianjin YINONIY Technology Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Custom-Logo-Fashion-High-grade-Triangle_1601826242075.html",
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 463,
      unit_price_max_cents: 556,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 2,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (2 × 5,56 € + 15 € de port estimé)
      customs_duty_cents: 1022,
      description:
        "Cape triangulaire longue en maille pour femme, douce et chaude, pour l'hiver. 4,63 à 5,56 € pièce selon la quantité, minimum 2 pièces, 473 ventes affichées sur Alibaba. Déconseillée pour le budget : le test minimal de 2 pièces revient à ≈ 36,30 € tout compris, au-dessus du plafond de 30 €.",
      characteristics: [
        { label: "Fabrication", value: "Maille (titre de l'annonce)", status: "confirme" },
        { label: "Composition", value: "Non affichée", status: "non_verifie" },
        { label: "Dimensions", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "473 ventes affichées sur la liste Alibaba au 04/12/2026.",
      competition: [],
      analysis: {
        potential: "Revient ≈ 18 € pièce sur un test de 2 pièces : la marge n'existe qu'avec une commande plus grosse, hors budget.",
        demand: "Volume correct chez le fournisseur (473 ventes). Demande Vinted non mesurée.",
        positioning: "Écharpe tendance sans marque ; aucun prix d'enseigne lisible (prix Auchan masqué, La Redoute en erreur).",
        seasonality: "Octobre à février.",
        score: 1,
      },
      risks: [
        "Test minimal au-dessus de 30 € : sort de la règle de budget du projet.",
        "Aucun concurrent lisible : prix de revente non validé.",
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « écharpe en maille à rayures »", url: "https://french.alibaba.com/g/vertical-stripe-knit-scarf.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé pour le budget : aucun calcul de prix utile sur 2 pièces.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-04-pochette-rangement-cables",
      name: "Pochette de voyage pour câbles et chargeurs",
      category: "Rangement",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Dongguan Salovey Bags Co., Ltd. (Alibaba)",
      supplier_url: "https://www.alibaba.com/product-detail/Large-Capacity-PU-Travel-Organizer-Bag_1602025595548.html",
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: null,
      unit_price_max_cents: null,
      price_status: "estime",
      price_observed_at: AT,
      moq: 200,
      test_quantity: 200,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Pochette zippée en PU pour câbles et petits accessoires électroniques (l'objet lui-même n'est pas électrique). Seule offre lisible : 3,30 à 4,60 $US pièce, minimum 200 pièces, 3 ventes. Déconseillée : le minimum de commande représente plus de 600 $US, très au-dessus du budget de test, et aucune pochette en tissu n'apparaît dans les listes lisibles.",
      characteristics: [
        { label: "Matière", value: "PU (titre de l'annonce)", status: "confirme" },
        { label: "Dimensions", value: "Non affichées (« grande capacité » selon le titre)", status: "non_verifie" },
      ],
      availability: "3 ventes affichées sur la liste Alibaba au 04/12/2026.",
      competition: [
        {
          label: "LDLC.pro : trousse de rangement Belkin Travel Tech Organiser, gris",
          url: "https://www.ldlc.pro/fiche/PB00703396.html",
          price_cents: 2995,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit de marque, en stock ; matière non affichée.",
        },
      ],
      analysis: {
        potential: "Nul dans le budget actuel : minimum de 200 pièces.",
        demand: "Très faible chez ce fournisseur (3 ventes).",
        positioning: "Face aux marques (Belkin 29,95 €) et aux pochettes d'enseigne à moins de 10 € chez Pearl (non identiques).",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: [
        "Minimum de commande de 200 pièces : impossible à tester avec 100 € de budget.",
        "Prix en dollars : le prix en euros n'est pas affiché.",
      ],
      sources: [
        { label: "Alibaba : liste « organiseur de câbles de voyage »", url: "https://french.alibaba.com/products/travel-cable-organizer.html", kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "LDLC.pro : Belkin Travel Tech Organiser 29,95 €", url: "https://www.ldlc.pro/fiche/PB00703396.html", kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé et sans prix d'achat en euros : aucun calcul possible.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-04-chaussettes-noel-adulte",
      name: "Chaussettes de Noël à motif pour adulte",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_name: null,
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: null,
      unit_price_max_cents: null,
      price_status: "estime",
      price_observed_at: null,
      moq: 35,
      test_quantity: 35,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Chaussettes à motif de Noël (renne, bonhomme de neige) pour adulte. Déconseillées : C&A vend des lots de 3 paires neuves à 7,99 €, soit ≈ 2,66 € la paire, très loin du plancher de 8 € visé sur Vinted. Côté fournisseur, la seule offre complète lue (Ningbo Retop Textile, 0,46 à 1,50 $US la paire) exige 35 paires minimum.",
      characteristics: [],
      availability: null,
      competition: [
        {
          label: "C&A Belgique : lot de 3 - renne - chaussettes à noppes de Noël",
          url: "https://www.c-and-a.com/be/fr/shop/tendance-chaussettes-de-noel",
          price_cents: 799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix pour un lot de 3 ; aucun produit fournisseur à comparer.",
        },
        {
          label: "C&A Belgique : lot de 3 paires - chaussettes (bordeaux, bleu / gris)",
          url: "https://www.c-and-a.com/be/fr/shop/tendance-chaussettes-de-noel",
          price_cents: 999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix pour un lot de 3 paires.",
        },
      ],
      analysis: {
        potential: "Nul : les enseignes vendent la paire autour de 2,70 €.",
        demand: "Saison très courte (décembre) et articles déjà présents partout en magasin.",
        positioning: "Aucune place au-dessus de 8 € sans motif original ni marque.",
        seasonality: "Décembre uniquement.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par les enseignes (7,99 € les 3 paires chez C&A).",
        "Saison terminée avant l'arrivée d'une commande passée aujourd'hui en Chine.",
        "Évitez tout motif sous licence (Grinch, personnages) : contrefaçon.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "C&A Belgique : chaussettes de Noël", url: "https://www.c-and-a.com/be/fr/shop/tendance-chaussettes-de-noel", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Alibaba : liste « chaussettes de Noël adulte »", url: "https://french.alibaba.com/products/christmas-socks-adult.html", kind: "fournisseur", observed_at: AT, status: "lu" },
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
