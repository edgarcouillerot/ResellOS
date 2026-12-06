import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 06/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Changement de méthode : les 5 lots précédents échouaient tous à cause du port Chine → France
 * estimé à 15 € et du forfait douane. Ce lot regarde aussi des lots de déstockage vendus en France
 * (Destockplus), sans douane et avec un port affiché.
 */
const AT = "2026-12-06T05:45:00.000Z";

const IMPORT_RISK =
  "Frais d'import estimés : TVA à l'importation 20 % (non récupérable en franchise de TVA) + droit forfaitaire 3 € et frais de traitement 2 € par catégorie d'article et par colis (douane.gouv.fr). Le régime exact d'un achat professionnel sur Alibaba reste à confirmer au moment de la commande.";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles (Refashion) avant de vendre en volume.";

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

const PRIMARK_HAIR = "https://www.primark.com/fr-be/c/femme/accessoires/accessoires-cheveux?page=2";

export const BATCH_2026_12_06: ResearchBatch = {
  run: {
    ref: "2026-12-06-planifie",
    title: "Recherche planifiée : lot d'accessoires cheveux en déstockage, bonnet de nuit en satin et lot de scrapbooking",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-06T05:32:00.000Z",
    finished_at: "2026-12-06T06:20:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Pistes étudiées : un lot de 100 accessoires pour cheveux neufs vendu par un soldeur français, un bonnet de nuit en satin sur Alibaba, un lot de 300 articles de scrapbooking du même soldeur. Un masque de sommeil en satin a été regardé puis écarté sans fiche (aucun prix fournisseur lisible).",
    summary:
      "3 produits étudiés, 1 à tester, 2 déconseillés. Le candidat est un lot de 100 accessoires pour cheveux neufs, emballés et étiquetés (barrettes, chouchous, élastiques, serre-tête…) vendu 25 € + 4,30 € de port par un soldeur de Prades (66) sur Destockplus : 29,30 € le test, soit ≈ 0,29 € pièce, sans douane. À revendre en lots de 12 à 15 pièces vers 8 €, face aux lots Primark de 5 à 6 pièces à 4 à 6 €. Deux réserves avant d'acheter : le contenu exact n'est pas listé, et la page ne dit pas si le prix est HT (le test passerait alors à ≈ 34,30 €). Déconseillés : bonnet de nuit en satin (revient ≈ 5,37 € pièce pour 5, alors qu'un bonnet en satin neuf est vendu 5,49 € en ligne) et lot de scrapbooking (49,90 € avec le port, au-dessus des 30 € du test).",
    sources_checked: [
      { url: "https://www.destockplus.com/acheter/c-668824-100-accessoires-mode-pour-cheveux.html", label: "Destockplus : 100 accessoires mode pour cheveux (Soldeo)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-668826-300-articles-deco-scrapbooking.html", label: "Destockplus : 300 articles déco scrapbooking (Soldeo)", result: "partiel", note: "Copie en cache datée du 11/10/2026 : disponibilité actuelle non confirmée." },
      { url: "https://www.destockplus.com/acheter/c-576100-lot-d-accessoires-coiffants.html", label: "Destockplus : lot de 1000 accessoires coiffants", result: "lu", note: "150 € le lot, état non indiqué : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-569478-lot-d-accessoires-hiver.html", label: "Destockplus : lot d'accessoires d'hiver", result: "lu", note: "380 € pour 99 pièces : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-921112-lot-bonnet-echarpes-gants-femme.html", label: "Destockplus : lot bonnets, écharpes, gants", result: "lu", note: "2 200 € le lot : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-304047-lotb-de-bijoux-fantaisie-neuf.html", label: "Destockplus : lot de bijoux fantaisie", result: "lu", note: "500 € pour 400 pièces, stock de 2009, métal non précisé : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-540025-grossiste-en-ligne-accessoires.html", label: "Destockplus : écharpes viscose (accessoiresengros.com)", result: "lu", note: "1,50 € HT l'unité, port non indiqué, annonce non datée." },
      { url: "https://www.destockplus.com/acheter/c-679337-lot-accessoires.html", label: "Destockplus : lot d'accessoires pour animaux", result: "lu", note: "Hors sujet, 450 €." },
      { url: "https://french.alibaba.com/g/silk-sleeping-cap_4.html", label: "Alibaba : bonnets de nuit en soie et satin", result: "lu", note: "40 offres, prix en euros ; lien de fiche pour 20 offres seulement." },
      { url: "https://alibaba.com/showroom/luxury-sleep-mask.html", label: "Alibaba (anglais) : masques de sommeil", result: "partiel", note: "Texte de présentation seulement, aucune offre affichée." },
      { url: "https://www.boticinal.com/cosmetic-club-bonnet-de-nuit-en-satin-1-unite.html", label: "Boticinal : bonnet de nuit en satin Cosmetic Club", result: "lu" },
      { url: "https://www.beautybay.com/fr/p/kitsch/satin-sleep-cap", label: "Beauty Bay : Kitsch Satin Sleep Cap", result: "lu", note: "Prix en livres sterling seulement (11,00 £) : non retenu comme concurrent." },
      { url: "https://www.beautybay.com/fr/p/brushworks/double-layer-satin-hair-bonnet-black/", label: "Beauty Bay : Brushworks bonnet satin double couche", result: "lu", note: "Prix en livres sterling seulement (11,95 £) : non retenu comme concurrent." },
      { url: "https://www.manomano.fr/p/bonnet-en-soie-pour-cheveux-boucles-naturels-bonnet-de-nuit-en-satin-220622830", label: "ManoMano : bonnet de nuit en satin", result: "lu", note: "Prix affiché 150,87 € : aberrant, non retenu." },
      { url: "https://mykitsch.com/fr/products/satin-sleep-cap", label: "Kitsch : bonnet de nuit en satin", result: "partiel", note: "Le prix du bonnet n'apparaît pas ; seuls d'autres produits en dollars." },
      { url: "https://www.galaxus.fr/fr/page/le-bonnet-de-nuit-en-satin-revolution-capillaire-ou-phenomene-internet-36469", label: "Galaxus : article sur les bonnets en satin", result: "partiel", note: "Aucun prix identifiable." },
      { url: PRIMARK_HAIR, label: "Primark Belgique : accessoires cheveux (page 2)", result: "lu" },
      { url: "https://shop.mango.com/mc/fr/c/femme/autres-accessoires/accessoires-pour-cheveux/ccc4effb", label: "Mango : accessoires pour cheveux", result: "lu" },
      { url: "https://www.primark.com/fr-fr/p/masque-pour-les-yeux-a-rayures-et-volants-multicolore-991184244935", label: "Primark : masque pour les yeux", result: "lu" },
      { url: "https://www.sephora.fr/p/masque-de-sommeil-en-forme-de-coeur-en-satin-564181.html", label: "Sephora : masque de sommeil cœur en satin", result: "lu" },
      { url: "https://www.primark.com/fr-be/p/bonnet-de-nuit-en-satin-pour-cheveux-longs-ps-rose-991170311306", label: "Primark : bonnet de nuit en satin", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.primark.com/fr-be/p/lot-de-9-chouchous-de-nuit-en-satin-rose-991170374306", label: "Primark : lot de 9 chouchous de nuit", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.action.com/fr-fr/p/3015702/bonnet-de-nuit-en-satin/", label: "Action : bonnet de nuit en satin", result: "bloque", note: "Erreur côté site." },
      { url: "https://fr.accio.com/plp/masque-sommeil-soie-luxe", label: "Accio : masques de sommeil", result: "bloque", note: "Erreur côté site." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Decathlon, Mango Outlet", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Le prix de revente des petits lots est une estimation fondée sur les prix Primark.",
      "Lot d'accessoires cheveux : le contenu exact (nombre de chaque article, matières, présence d'articles pour enfants ou de marques) n'est pas listé sur la page. Seuls des exemples sont cités.",
      "Destockplus n'indique ni HT ni TTC sur les deux lots Soldeo, ni de date de publication. La quantité « 9 » affichée sur le lot cheveux est probablement le nombre de lots disponibles (non confirmé).",
      "La page du lot de scrapbooking a été lue dans une copie en cache du 11/10/2026 : le lot peut avoir été vendu depuis.",
      "Les prix Primark viennent de la boutique belge (fr-be), seule lisible ce jour ; ils peuvent différer en France.",
      "Bonnet de nuit : aucune fiche Alibaba ouverte, l'offre retenue n'a pas de lien de fiche dans la liste. Port Chine → France estimé à 15 € (confiance faible).",
      "Masque de sommeil en satin écarté sans fiche : aucun prix fournisseur lisible (Accio en erreur, liste Alibaba vide) ; prix publics relevés de 3,00 € (Primark) à 11,00 € (Sephora).",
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
        "Soldeur installé à Prades (66), inscrit sur Destockplus depuis le 18/02/2015. Lots d'articles neufs à prix fixe, livraison en point relais dans toute la France ou retrait sur place. Contact par la messagerie du site. HT ou TTC non précisé sur les annonces.",
    },
  ],
  items: [
    {
      ref: "2026-12-06-lot-100-accessoires-cheveux",
      name: "Lot de 100 accessoires pour cheveux neufs (déstockage)",
      category: "Accessoires de mode",
      verdict: "a_tester",
      supplier_ref: "destockplus-soldeo",
      supplier_name: "Soldeo, Prades (66) (Destockplus)",
      supplier_url: "https://www.destockplus.com/acheter/c-668824-100-accessoires-mode-pour-cheveux.html",
      reference_image_url: null,
      reference_image_note: null,
      // 25 € le lot de 100 pièces
      unit_price_min_cents: 25,
      unit_price_max_cents: 25,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 100,
      test_quantity: 100,
      inbound_shipping_cents: 430,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Lot de 100 accessoires pour cheveux « neuf, emballé et étiquetés », vendu 25 € le lot + 4,30 € de port (point relais, toute la France) par un soldeur de Prades. Exemples cités : barrettes de divers modèles, chouchous de diverses tailles et couleurs, élastiques, serre-tête ; la liste n'est pas complète. Revient ≈ 0,29 € pièce, 29,30 € le test, sans douane. Idée de vente : regrouper les pièces en lots assortis de 12 à 15 pièces vendus vers 8 €, bien plus fournis que les lots Primark (5 à 6 pièces pour 4 à 6 €).",
      characteristics: [
        { label: "État", value: "Neuf, emballé et étiqueté (annonce)", status: "confirme" },
        { label: "Nombre de pièces", value: "100 (annonce)", status: "confirme" },
        { label: "Types d'articles", value: "Barrettes, chouchous, élastiques, serre-tête… (exemples de l'annonce, liste incomplète)", status: "confirme" },
        { label: "Répartition par type", value: "Non affichée", status: "non_verifie" },
        { label: "Matières", value: "Non affichées", status: "non_verifie" },
        { label: "Marques", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "Quantité affichée : 9 (probablement 9 lots disponibles). Annonce non datée.",
      competition: [
        {
          label: "Primark Belgique : lot de 5 accessoires pour cheveux",
          url: PRIMARK_HAIR,
          price_cents: 600,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Composition du lot Primark inconnue ; même principe de lot assorti.",
        },
        {
          label: "Primark Belgique : lot de 6 chouchous fins en satin",
          url: PRIMARK_HAIR,
          price_cents: 400,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Primark Belgique : lot de 5 barrettes anti-marques",
          url: PRIMARK_HAIR,
          price_cents: 400,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Primark Belgique : lot de 2 barrettes à nœud en satin",
          url: PRIMARK_HAIR,
          price_cents: 500,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Mango : lot de 3 serre-têtes satinés",
          url: "https://shop.mango.com/mc/fr/c/femme/autres-accessoires/accessoires-pour-cheveux/ccc4effb",
          price_cents: 1599,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Boutique Mango Monaco (fr) ; gamme plus haute que le lot.",
        },
      ],
      analysis: {
        potential:
          "Revient ≈ 0,29 € pièce. En lots de 12 à 15 pièces vendus vers 8 €, les 100 pièces donneraient 6 à 8 lots, soit ≈ 48 à 64 € de chiffre d'affaires pour 29,30 € (estimation, dépend du contenu réel et de la demande Vinted, non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Primark vend ces articles en lots de 4 à 6 €, ce qui montre une demande pour des lots bon marché.",
        positioning: "Lots 2 à 3 fois plus fournis que ceux de Primark pour un prix proche ; pas de place pour un prix à la pièce au-dessus de 2 €.",
        seasonality: "Toute l'année ; les lots assortis peuvent se vendre comme petit cadeau en décembre.",
        score: 3,
      },
      risks: [
        HT_RISK,
        "Contenu non listé : certaines pièces peuvent être invendables (modèles datés, articles pour enfants, élastiques à l'unité).",
        "N'annoncez aucun usage pour enfant : les articles pour enfants sont soumis à des règles de sécurité propres.",
        "Vérifiez à réception qu'aucune pièce ne porte une marque ou un personnage sous licence : en cas de doute, ne la vendez pas (contrefaçon).",
        "Vendre en lots demande du temps de tri, de photo et d'emballage pour une marge de quelques euros par lot.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : 100 accessoires mode pour cheveux (Soldeo)", url: "https://www.destockplus.com/acheter/c-668824-100-accessoires-mode-pour-cheveux.html", kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Primark Belgique : accessoires cheveux", url: PRIMARK_HAIR, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Mango : accessoires pour cheveux", url: "https://shop.mango.com/mc/fr/c/femme/autres-accessoires/accessoires-pour-cheveux/ccc4effb", kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale:
          "Vendre en lots assortis de 12 à 15 pièces vers 8 € (plancher du projet), face aux lots Primark de 5 à 6 pièces à 4 à 6 €. Prix à fixer à réception selon le contenu réel. Avant de commander : demander au vendeur si le prix est TTC et la liste du contenu.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot d'accessoires pour cheveux neufs",
        description:
          "Lot d'accessoires pour cheveux neufs, avec emballage et étiquette.\n\nArticles neufs, vendus par un professionnel.\n\nContenu : [à préciser à réception]\nNombre de pièces : [à compter à réception]\nCouleurs : [à préciser]\n\nEnvoi rapide.",
        features: ["Neuf avec étiquette"],
        keywords: ["lot accessoires cheveux", "chouchous", "barrettes", "élastiques cheveux", "serre-tête"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-06-bonnet-nuit-satin",
      name: "Bonnet de nuit en satin pour cheveux",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "alibaba",
      supplier_name: "Yiwu Vion Import & Export Co., Ltd. (Alibaba)",
      supplier_url: null,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 52,
      unit_price_max_cents: 64,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 2,
      test_quantity: 5,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      // 500 c de forfait douane + TVA 20 % sur (5 × 0,64 € + 15 € de port estimé)
      customs_duty_cents: 864,
      description:
        "Bonnet en satin pour dormir, coupe ample (« slouchy ») selon le titre. 0,5233 à 0,6448 € pièce, minimum 2 pièces, aucune vente affichée. Revient estimé ≈ 5,37 € pièce pour 5 pièces. Une offre double couche réversible (Yiwu Wells Knitting, 1,13 à 1,69 €, minimum 2) reviendrait à ≈ 9,69 € pièce pour 3 pièces. Déconseillé : un bonnet de nuit en satin neuf est vendu 5,49 € en ligne (Cosmetic Club) ; les modèles de marque (Kitsch, Brushworks) sont autour de 11 à 12 £.",
      characteristics: [
        { label: "Matière", value: "Satin (titre de l'annonce)", status: "confirme" },
        { label: "Composition exacte", value: "Non affichée", status: "non_verifie" },
        { label: "Simple ou double couche", value: "Non affiché", status: "non_verifie" },
        { label: "Dimensions", value: "Non affichées", status: "non_verifie" },
      ],
      availability: "Aucune vente affichée sur la liste Alibaba au 06/12/2026.",
      competition: [
        {
          label: "Boticinal : Cosmetic Club, bonnet de nuit en satin, 1 unité",
          url: "https://www.boticinal.com/cosmetic-club-bonnet-de-nuit-en-satin-1-unite.html",
          price_cents: 549,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "97 % polyester, 3 % spandex, élastique, 20 × 29 cm. Proche, mais le nombre de couches du produit fournisseur est inconnu.",
        },
      ],
      analysis: {
        potential: "Nul : revient ≈ 5,37 € pièce, presque le prix d'un bonnet neuf vendu en ligne (5,49 €).",
        demand: "Non mesurée chez ce fournisseur (aucune vente). Produit répandu, vendu aussi chez Primark et Action (pages non lisibles ce jour).",
        positioning: "Aucune place au-dessus de 8 € pour un bonnet en satin sans marque.",
        seasonality: "Toute l'année.",
        score: 2,
      },
      risks: [
        "Prix plafond fixé par les bonnets neufs à ≈ 5,50 € et par les enseignes à petit prix.",
        "Aucun lien de fiche fournisseur dans la liste : le fournisseur doit être retrouvé à la main sur Alibaba.",
        "N'annoncez aucune propriété capillaire (anti-frisottis, anti-casse) : non vérifiée.",
        IMPORT_RISK,
        TEXTILE_RISK,
        SHIPPING_RISK,
      ],
      sources: [
        { label: "Alibaba : bonnets de nuit en soie et satin", url: "https://french.alibaba.com/g/silk-sleeping-cap_4.html", kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Boticinal : bonnet de nuit en satin 5,49 €", url: "https://www.boticinal.com/cosmetic-club-bonnet-de-nuit-en-satin-1-unite.html", kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Beauty Bay : Brushworks bonnet satin double couche (11,95 £)", url: "https://www.beautybay.com/fr/p/brushworks/double-layer-satin-hair-bonnet-black/", kind: "concurrence", observed_at: AT, status: "lu" },
        DOUANE_SOURCE,
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le coût de revient du test égale le prix d'un bonnet neuf en ligne.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-06-lot-300-scrapbooking",
      name: "Lot de 300 articles déco de scrapbooking (déstockage)",
      category: "Loisirs créatifs",
      verdict: "deconseille",
      supplier_ref: "destockplus-soldeo",
      supplier_name: "Soldeo, Prades (66) (Destockplus)",
      supplier_url: "https://www.destockplus.com/acheter/c-668826-300-articles-deco-scrapbooking.html",
      reference_image_url: null,
      reference_image_note: null,
      // 45 € le lot de 300 articles
      unit_price_min_cents: 15,
      unit_price_max_cents: 15,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 300,
      test_quantity: 300,
      inbound_shipping_cents: 490,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Lot de 300 articles déco pour le scrapbooking et les loisirs créatifs, neufs avec emballage et étiquettes, plusieurs thèmes et coloris, vendu 45 € + 4,90 € de port par le même soldeur. Revient ≈ 0,17 € pièce. Déconseillé pour ce test : 49,90 € au total, au-dessus des 30 €. À revoir seulement si le lot cheveux du même vendeur se vend bien (un seul envoi groupé pourrait réduire le port).",
      characteristics: [
        { label: "État", value: "Neuf, emballé et étiqueté (annonce)", status: "confirme" },
        { label: "Nombre d'articles", value: "300 (annonce)", status: "confirme" },
        { label: "Types d'articles", value: "Non détaillés", status: "non_verifie" },
      ],
      availability: "Lu dans une copie en cache du 11/10/2026 : disponibilité actuelle non confirmée.",
      competition: [],
      analysis: {
        potential: "Non évaluable : contenu non détaillé et aucun prix concurrent relevé.",
        demand: "Non mesurée.",
        positioning: "Non évaluable sans connaître le contenu.",
        seasonality: "Toute l'année.",
        score: 1,
      },
      risks: [
        "Test à 49,90 € : au-dessus du plafond de 30 €.",
        HT_RISK,
        "Des articles de loisirs créatifs destinés aux enfants peuvent relever de la réglementation des jouets : à exclure de la revente.",
        "Contenu inconnu : une partie peut être invendable.",
      ],
      sources: [
        { label: "Destockplus : 300 articles déco scrapbooking (Soldeo)", url: "https://www.destockplus.com/acheter/c-668826-300-articles-deco-scrapbooking.html", kind: "fournisseur", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé pour ce budget de test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
