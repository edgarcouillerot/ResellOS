import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 05/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 */
const AT = "2026-12-05T06:00:00.000Z";

/** Taux lu sur la Banque de France le 01/12/2026 : 1 € = 1,0907 $US. */
const USD_NOTE =
  "Prix fournisseur lu en dollars US ; converti en euros au taux Banque de France du 01/12/2026 (1 € = 1,0907 $US). Le montant réel est fixé au panier.";

const IMPORT_RISK =
  "Frais d'import estimés : TVA à l'importation 20 % (non récupérable en franchise de TVA) + droit forfaitaire 3 € et frais de traitement 2 € par catégorie d'article et par colis (douane.gouv.fr). Le régime exact d'un achat professionnel sur Alibaba reste à confirmer au moment de la commande.";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles (Refashion) avant de vendre en volume.";

const SHIPPING_RISK =
  "Frais de port Chine → France non affichés : estimés à 15 € pour un petit colis (confiance faible).";

const DOUANE_SOURCE = {
  label: "Douane : petits colis",
  url: "https://www.douane.gouv.fr/petits-colis-ce-qui-change-pour-vos-achats-en-ligne",
  kind: "reglementation" as const,
  observed_at: AT,
  status: "lu" as const,
};

const FX_SOURCE = {
  label: "Banque de France : parités quotidiennes du 01/12/2026",
  url: "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-de-change-parites-quotidiennes-2026-12-01",
  kind: "autre" as const,
  observed_at: AT,
  status: "lu" as const,
};

export const BATCH_2026_12_05: ResearchBatch = {
  run: {
    ref: "2026-12-05-planifie",
    title: "Recherche planifiée : barrette nœud, bandeau tricot, cagoule en maille et porte-clés pompon",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-05T05:32:00.000Z",
    finished_at: "2026-12-05T06:40:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Pistes étudiées : barrette à grand nœud en ruban, bandeau d'hiver en tricot doublé, cagoule en maille, porte-clés pompon en fausse fourrure. Un sac cabas en toile de coton a été regardé puis écarté faute de données suffisantes.",
    summary:
      "4 produits étudiés, aucun à tester. Les 4 sont déconseillés, chacun pour une raison lue sur une page : barrette à nœud (Primark vend une barrette à nœud oversize neuve à 5,00 €, et des offres AliExpress sont listées entre 1,93 et 2,91 € : impossible de vendre au-dessus de 8 €), bandeau tricot (le test minimal de 10 pièces revient à ≈ 35,60 € tout compris, au-dessus de 30 €), cagoule en maille (le seul fournisseur à petit minimum est à 3,51-3,54 $US : 2 pièces reviennent déjà à ≈ 30,80 €) et porte-clés pompon (prix publics de 1,55 à 7,77 €, sous le plancher de 8 €). Constat de fond : avec un port estimé à 15 € et 5 € de forfait douane par catégorie, un test isolé sous 30 € n'est possible que pour des articles à moins de ≈ 1 € pièce, et ceux-là se revendent rarement plus de 8 €.",
    sources_checked: [
      { url: "https://french.alibaba.com/f/hairs-clip.html", label: "Alibaba : pinces à cheveux", result: "lu", note: "Première page de la liste lue ; une seule barrette à nœud, prix en euros." },
      { url: "https://french.alibaba.com/f/sur-tête.html", label: "Alibaba : « sur tête »", result: "partiel", note: "Hors sujet : ponts roulants et grues, aucun bandeau." },
      { url: "https://french.alibaba.com/f/les-sac.html", label: "Alibaba : sacs", result: "lu", note: "Aucun cabas en toile de coton, seulement des sacs non tissés à 2000 pièces minimum." },
      { url: "https://fr.accio.com/plp/bandeau-femme-hiver", label: "Accio (offres Alibaba) : bandeaux d'hiver", result: "partiel", note: "13 offres lues, prix en $US ; aucun lien vers une fiche Alibaba individuelle." },
      { url: "https://fr.accio.com/plp/cagoule-femme-hiver", label: "Accio (offres Alibaba) : cagoules d'hiver", result: "lu", note: "2 cagoules en tricot, minimum 50 et 100 pièces." },
      { url: "https://fr.accio.com/plp/balsclava", label: "Accio (offres Alibaba) : cagoules", result: "partiel", note: "4 cagoules en tricot, prix en $US, aucun lien par fiche, aucune vente affichée." },
      { url: "https://fr.accio.com/plp/pompom-faux-fur", label: "Accio (offres Alibaba) : pompons en fausse fourrure", result: "partiel", note: "7 offres, prix en $US, aucune vente affichée, aucun lien par fiche." },
      { url: "https://fr.accio.com/plp/unisex-canvas-tote-bag", label: "Accio (offres Alibaba) : cabas en toile", result: "lu", note: "30 offres, presque toutes à 100 pièces minimum ou plus." },
      { url: "https://alibaba.com/showroom/knitted-balaclava.html", label: "Alibaba (anglais) : cagoules en maille", result: "partiel", note: "Texte de présentation seulement, aucune offre affichée." },
      { url: "https://www.primark.com/fr-fr/p/barrette-a-nud-oversize-noir-991185054804", label: "Primark : barrette à nœud oversize", result: "lu" },
      { url: "https://www.c-and-a.com/be/fr/shop/lot-de-2-noeud-bandeau-cheveux-2261949/1", label: "C&A Belgique : lot de 2 bandeaux à nœud", result: "lu", note: "Article pour fille : non retenu comme concurrent." },
      { url: "https://www.c-and-a.com/be/fr/shop/femme-tote-bags", label: "C&A Belgique : sacs femme", result: "lu", note: "Aucun cabas en toile de coton." },
      { url: "https://www.c-and-a.com/fr/fr/shop/femme-inspiration-tendances-tricot", label: "C&A : tendances tricot", result: "lu", note: "Aucun bandeau ni accessoire en maille." },
      { url: "https://www.touslesprix.com/achat,barette-femme.html", label: "Touslesprix : barrettes femme", result: "lu" },
      { url: "https://www.touslesprix.com/achat,casquette-femme-en-tricot.html", label: "Touslesprix : bonnets et bandeaux tricot", result: "lu" },
      { url: "https://www.touslesprix.com/achat,porte-cle-fourrure.html", label: "Touslesprix : porte-clés fourrure", result: "lu" },
      { url: "https://www.touslesprix.com/achat,sac-toile-leger.html", label: "Touslesprix : sacs en toile légers", result: "lu" },
      { url: "https://ledenicheur.fr/s/cagoule-femme-noir/", label: "Ledenicheur : cagoules femme noires", result: "lu", note: "Comparateur ; les offres listées sont vendues sur Amazon.fr (Amazon lui-même non consulté)." },
      { url: "https://www.urbanoutfitters.com/fr-fr/shop/uo-yellow-balaclava", label: "Urban Outfitters : cagoule jaune", result: "partiel", note: "Épuisée ; prix lu seulement dans les métadonnées (9,00 €)." },
      { url: "https://www.urbanoutfitters.com/fr-fr/shop/uo-faux-fur-tail-keyring", label: "Urban Outfitters : porte-clés fausse fourrure", result: "partiel", note: "Épuisé, prix affiché 0,00 € : non retenu." },
      { url: "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-de-change-parites-quotidiennes-2026-12-01", label: "Banque de France : taux de change du 01/12/2026", result: "lu" },
      { url: "https://www.action.com/fr-fr/p/3218137/tote-bag/", label: "Action : tote bag", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Decathlon, Mango Outlet", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet). Leurs prix n'apparaissent ici que via des comparateurs publics." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé.",
      "Aucune fiche produit Alibaba n'a été ouverte : photos, dimensions, poids et frais de port fournisseur n'ont pas été lus.",
      "Trois offres fournisseurs viennent d'Accio (reprise des offres Alibaba) : prix en $US, sans lien vers la fiche ; les prix en euros sont donc estimés par conversion.",
      "Frais de port Chine → France non affichés : estimés à 15 € par petit colis. Confiance faible. C'est ce poste qui fait échouer la plupart des tests isolés sous 30 €.",
      "Piste à étudier hors de ce lot : regrouper plusieurs articles déjà repérés chez un même fournisseur dans un seul colis partage les 15 € de port, mais ajoute 5 € de forfait douane par catégorie d'article.",
      "Certains prix concurrents viennent de comparateurs (Touslesprix, Ledenicheur) qui reprennent des offres AliExpress, Cdiscount, Joom ou Amazon : ils sont relevés tels qu'affichés, sans vérification sur le site vendeur.",
      "Cabas en toile de coton écarté sans fiche : aucun fournisseur lisible sous 100 pièces avec un prix en euros, et aucun prix d'enseigne identique relevé.",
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
      ref: "2026-12-05-barrette-grand-noeud-ruban",
      name: "Barrette à grand nœud avec long ruban",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Yiwu Lan Hui E-Commerce Co., Ltd. (Alibaba)",
      supplier_url: "https://french.alibaba.com/product-detail/Large-Bow-Hair-Clip-Elegant-Long_1601626547587.html",
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 48,
      unit_price_max_cents: 48,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 10,
      test_quantity: 10,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (10 × 0,48 € + 15 € de port estimé)
      customs_duty_cents: 896,
      description:
        "Grande pince à cheveux à nœud avec long ruban, motif ondulé à pois, pour queue-de-cheval. 0,4787 € pièce, minimum 10 pièces, 148 ventes affichées sur Alibaba. Revient estimé ≈ 2,88 € pièce pour 10 pièces. Déconseillée : Primark vend une barrette à nœud oversize neuve à 5,00 € et des offres AliExpress similaires sont listées entre 1,93 et 2,91 € ; impossible de dépasser le plancher de 8 € visé.",
      characteristics: [
        { label: "Motif", value: "Ondulé à pois (titre de l'annonce)", status: "confirme" },
        { label: "Matière du ruban", value: "Non affichée", status: "non_verifie" },
        { label: "Dimensions", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "148 ventes affichées sur la liste Alibaba au 05/12/2026.",
      competition: [
        {
          label: "Primark : barrette à nœud oversize, noir, femme",
          url: "https://www.primark.com/fr-fr/p/barrette-a-nud-oversize-noir-991185054804",
          price_cents: 500,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Même usage, mais nœud oversize sans long ruban ni motif à pois. Polyester 68 % selon la page.",
        },
        {
          label: "Touslesprix (offre AliExpress) : pince à cheveux nœud ruban femme",
          url: "https://www.touslesprix.com/achat,barette-femme.html",
          price_cents: 193,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix affiché par le comparateur ; produit non vérifié sur AliExpress.",
        },
        {
          label: "Touslesprix (offre AliExpress) : pince grand nœud papillon, long ruban en satin",
          url: "https://www.touslesprix.com/achat,barette-femme.html",
          price_cents: 291,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Deux offres sous ce titre, à 2,04 € et 2,91 €.",
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 2,88 € pièce, mais le prix public neuf va de 1,93 € (AliExpress) à 5,00 € (Primark).",
        demand: "Volume modeste chez le fournisseur (148 ventes). Accessoire tendance, déjà présent en enseigne.",
        positioning: "Aucune place au-dessus de 8 € sans marque ni matière noble.",
        seasonality: "Toute l'année, pic pour les fêtes.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par Primark (5,00 €) et par les offres AliExpress (≈ 2 €).",
        "Le titre fournisseur vise aussi les filles : n'annoncez aucun usage pour enfant (règles de sécurité des articles pour enfants).",
        IMPORT_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Alibaba : liste « pinces à cheveux »", url: "https://french.alibaba.com/f/hairs-clip.html", kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Primark : barrette à nœud oversize 5,00 €", url: "https://www.primark.com/fr-fr/p/barrette-a-nud-oversize-noir-991185054804", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Touslesprix : barrettes femme", url: "https://www.touslesprix.com/achat,barette-femme.html", kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le marché neuf est sous 5 €, aucun palier au-dessus de 8 € n'est crédible.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-05-bandeau-tricot-double",
      name: "Bandeau d'hiver en tricot élastique doublé",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Guangzhou Quake E-Commerce Co., Ltd. (Alibaba, via Accio)",
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      // 0,85 à 1,15 $US ÷ 1,0907
      unit_price_min_cents: 78,
      unit_price_max_cents: 105,
      price_status: "estime",
      price_observed_at: AT,
      moq: 10,
      test_quantity: 10,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (10 × 1,05 € + 15 € de port estimé)
      customs_duty_cents: 1010,
      description:
        "Bandeau d'hiver pour femme en tricot élastique, doublé de « polaire pelucheuse » selon le titre. 0,85 à 1,15 $US pièce, minimum 10 pièces, 125 ventes, fournisseur noté 4,8/5 depuis 7 ans, livraison prévue d'ici le 20 janvier. Déconseillé : 10 pièces reviennent à ≈ 35,60 € tout compris, au-dessus des 30 € du test.",
      characteristics: [
        { label: "Matière", value: "Tricot élastique (titre de l'annonce)", status: "confirme" },
        { label: "Doublure", value: "Polaire pelucheuse (titre de l'annonce)", status: "confirme" },
        { label: "Composition exacte", value: "Non affichée", status: "non_verifie" },
        { label: "Coloris", value: "Non affichés", status: "non_verifie" },
      ],
      availability: "125 ventes affichées sur Accio au 05/12/2026 ; livraison prévue d'ici le 20 janvier.",
      competition: [
        {
          label: "Touslesprix (offre Cdiscount) : lot de 3 bandeaux cheveux femme hiver en tricot",
          url: "https://www.touslesprix.com/achat,casquette-femme-en-tricot.html",
          price_cents: 1692,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix pour 3 bandeaux (≈ 5,64 € pièce) ; doublure non précisée.",
        },
        {
          label: "Touslesprix (offre Cdiscount) : 2 bandeaux cheveux femme hiver tricot doublés en polaire",
          url: "https://www.touslesprix.com/achat,casquette-femme-en-tricot.html",
          price_cents: 2088,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix pour 2 bandeaux (≈ 10,44 € pièce).",
        },
      ],
      analysis: {
        potential: "Revient ≈ 3,56 € pièce pour 10 pièces : la marge existerait vers 8 à 10 €, mais le test dépasse le budget de 30 €.",
        demand: "Volume modeste chez ce fournisseur (125 ventes) ; produit de saison.",
        positioning: "Entre les lots à ≈ 5,64 € pièce et les bandeaux doublés à ≈ 10,44 € pièce relevés sur Cdiscount.",
        seasonality: "Novembre à février ; une livraison le 20 janvier laisse environ un mois de vente.",
        score: 1,
      },
      risks: [
        "Test minimal de 10 pièces à ≈ 35,60 € : hors budget de test.",
        "Livraison annoncée d'ici le 20 janvier : fin de saison à l'arrivée.",
        "Aucun lien vers la fiche Alibaba : le fournisseur doit être retrouvé à la main sur Alibaba avant toute commande.",
        USD_NOTE,
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Accio : bandeaux femme hiver", url: "https://fr.accio.com/plp/bandeau-femme-hiver", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Touslesprix : bandeaux tricot (offres Cdiscount)", url: "https://www.touslesprix.com/achat,casquette-femme-en-tricot.html", kind: "concurrence", observed_at: AT, status: "lu" },
        FX_SOURCE,
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé pour ce budget : le test dépasse 30 €. À revoir l'automne prochain dans une commande groupée.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-05-cagoule-maille",
      name: "Cagoule d'hiver en maille",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Xiamen Ruinatong Trading Co., Ltd. (Alibaba, via Accio)",
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      // 3,51 à 3,54 $US ÷ 1,0907
      unit_price_min_cents: 322,
      unit_price_max_cents: 325,
      price_status: "estime",
      price_observed_at: AT,
      moq: 1,
      test_quantity: 2,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (2 × 3,25 € + 15 € de port estimé)
      customs_duty_cents: 930,
      description:
        "Cagoule d'hiver tricotée, coupe-vent, en spandex et polyester selon le titre (annoncée « pour homme »). 3,51 à 3,54 $US pièce, minimum 1 pièce, aucune vente affichée. Les autres cagoules lues exigent 20 à 100 pièces. Déconseillée : 2 pièces reviennent déjà à ≈ 30,80 € tout compris (≈ 15,40 € pièce), au-dessus du prix public des cagoules en maille relevé entre 9 et 12 €.",
      characteristics: [
        { label: "Matière", value: "Spandex / polyester (titre de l'annonce)", status: "confirme" },
        { label: "Public", value: "Homme (titre de l'annonce)", status: "confirme" },
        { label: "Taille", value: "Non affichée", status: "non_verifie" },
      ],
      availability: "Aucune vente affichée ; 1 client intéressé.",
      competition: [
        {
          label: "Urban Outfitters : UO - Cagoule jaune, maille extensible",
          url: "https://www.urbanoutfitters.com/fr-fr/shop/uo-yellow-balaclava",
          price_cents: 900,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Épuisée ; prix lu dans les métadonnées de la page.",
        },
        {
          label: "Ledenicheur (offre Amazon.fr) : cagoule femme hiver, bonnet à capuche tricoté avec pompon",
          url: "https://ledenicheur.fr/s/cagoule-femme-noir/",
          price_cents: 949,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Ledenicheur (offre Amazon.fr) : cagoule en tricot noir avec cache-cou",
          url: "https://ledenicheur.fr/s/cagoule-femme-noir/",
          price_cents: 1199,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
      ],
      analysis: {
        potential: "Nul dans ce budget : revient ≈ 15,40 € pièce pour 2 pièces, au-dessus du prix public (9 à 12 €).",
        demand: "Non mesurée chez ce fournisseur (aucune vente). Article à la mode chez les enseignes jeunes.",
        positioning: "Impossible de se placer sous les 9 à 12 € des offres neuves avec ce coût de revient.",
        seasonality: "Novembre à février.",
        score: 1,
      },
      risks: [
        "Un test de 2 pièces dépasse déjà 30 € ; les offres moins chères exigent 20 pièces ou plus.",
        "Aucune vente chez ce fournisseur : fiabilité inconnue.",
        "Aucun lien vers la fiche Alibaba : le fournisseur doit être retrouvé à la main.",
        USD_NOTE,
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Accio : cagoules", url: "https://fr.accio.com/plp/balsclava", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Ledenicheur : cagoules femme", url: "https://ledenicheur.fr/s/cagoule-femme-noir/", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Urban Outfitters : cagoule jaune 9,00 €", url: "https://www.urbanoutfitters.com/fr-fr/shop/uo-yellow-balaclava", kind: "concurrence", observed_at: AT, status: "partiel" },
        FX_SOURCE,
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le coût de revient du test dépasse le prix public neuf.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-05-porte-cles-pompon",
      name: "Porte-clés pompon en fausse fourrure",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Yiwu Zixing E-commerce Business Firm (Alibaba, via Accio)",
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      // 0,25 à 0,39 $US ÷ 1,0907
      unit_price_min_cents: 23,
      unit_price_max_cents: 36,
      price_status: "estime",
      price_observed_at: AT,
      moq: 1,
      test_quantity: 10,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (10 × 0,36 € + 15 € de port estimé)
      customs_duty_cents: 872,
      description:
        "Porte-clés pompon en fourrure multicolore pour sac à main, « mignon et moelleux » selon le titre. 0,25 à 0,39 $US pièce, minimum 1 pièce, aucune vente affichée. Revient estimé ≈ 2,73 € pièce pour 10 pièces. Déconseillé : des porte-clés pompon en fausse fourrure sont affichés de 1,55 à 4,49 € (AliExpress) et de 7,37 à 7,77 € (Joom), sous le plancher de 8 €.",
      characteristics: [
        { label: "Matière", value: "« Fourrure » sans précision (titre de l'annonce)", status: "non_verifie" },
        { label: "Diamètre", value: "Non affiché", status: "non_verifie" },
        { label: "Attache", value: "Non affichée", status: "non_verifie" },
      ],
      availability: "Aucune vente affichée sur Accio au 05/12/2026.",
      competition: [
        {
          label: "Touslesprix (offre AliExpress) : porte-clés pompon 8 cm fausse fourrure, couleur or",
          url: "https://www.touslesprix.com/achat,porte-cle-fourrure.html",
          price_cents: 155,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Prix affiché par le comparateur ; taille du produit fournisseur inconnue.",
        },
        {
          label: "Touslesprix (offre AliExpress) : porte-clés en fausse fourrure de renard avec pompon",
          url: "https://www.touslesprix.com/achat,porte-cle-fourrure.html",
          price_cents: 449,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Touslesprix (offre Joom) : porte-clés mode boule de fourrure de lapin artificielle",
          url: "https://www.touslesprix.com/achat,porte-cle-fourrure.html",
          price_cents: 777,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 2,73 € pièce, mais l'offre neuve s'étale de 1,55 à 7,77 €.",
        demand: "Non mesurée chez ce fournisseur (aucune vente). Bijou de sac à la mode, offre très abondante.",
        positioning: "Aucune place au-dessus de 8 € pour un pompon sans marque.",
        seasonality: "Toute l'année, pic pour les fêtes.",
        score: 1,
      },
      risks: [
        "Prix plafond fixé par les offres en ligne (1,55 à 7,77 €).",
        "Le titre fournisseur dit « fourrure » sans préciser « fausse » : risque de vraie fourrure, à vérifier avant tout achat.",
        "Évitez tout pompon ou breloque imitant une marque ou un personnage sous licence : contrefaçon.",
        "Aucun lien vers la fiche Alibaba : le fournisseur doit être retrouvé à la main.",
        USD_NOTE,
        IMPORT_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Accio : pompons en fausse fourrure", url: "https://fr.accio.com/plp/pompom-faux-fur", kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Touslesprix : porte-clés fourrure", url: "https://www.touslesprix.com/achat,porte-cle-fourrure.html", kind: "concurrence", observed_at: AT, status: "lu" },
        FX_SOURCE,
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le marché neuf est sous 8 €.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
