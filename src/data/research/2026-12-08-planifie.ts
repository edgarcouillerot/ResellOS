import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 08/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 et du 07/12 : recherche de petits lots de déstockage en France
 * et dans l'UE sur Destockplus (pas de douane), après lecture de la page 2 de la boutique Soldeo.
 */
const AT = "2026-12-08T05:50:00.000Z";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : il faudrait alors ajouter 20 % de TVA. À demander au vendeur avant de commander.";

const BANDANA = "https://www.destockplus.com/acheter/c-876821-lot-bandana-100-coton-20-coloris.html";
const TIES_MIX = "https://www.destockplus.com/acheter/c-971052-080092-mix-de-cravates-et-noeuds.html";
const NECKLACES = "https://www.destockplus.com/acheter/c-966636-lot-de-133-bijoux-fantaisie-neufs.html";
const UO_BANDANA = "https://www.urbanoutfitters.com/fr-fr/shop/uo-cotton-bandana-headscarf";
const LEVIS_BANDANA = "https://www.levi.com/FR/fr_FR/accessoires/homme/bandana-paisley/p/771380631";
const PRIMARK_TIE = "https://www.primark.com/fr-be/p/cravate-classique-noir-991171746804";
const ZALANDO_TIES = "https://www.zalando.fr/cravates-et-accessoires-homme/?p=2";

export const BATCH_2026_12_08: ResearchBatch = {
  run: {
    ref: "2026-12-08-planifie",
    title: "Recherche planifiée : bandanas en coton, mix de cravates et lot de colliers fantaisie",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-08T05:32:00.000Z",
    finished_at: "2026-12-08T06:40:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Source principale : petits lots de déstockage sur Destockplus, vendus depuis la France ou l'UE (pas de douane). Pistes étudiées : bandanas 100 % coton (Saint-Ouen), mix de cravates et nœuds papillon (Allemagne), lot de 133 colliers fantaisie (Belgique). Écartés sans fiche : 24 jupes femme Soldeo (30 € + port sur devis, tailles inconnues), 15 paires d'escarpins et bottines Soldeo (23 € + port sur devis, lourd), 19 shorts de rugby Soldeo (tailles 24 à 40, possiblement enfant), 37 paires de mitaines (32 € hors port), 20 paires de boucles d'oreilles (60 € + 6 €), lots de porte-clés, d'accroche-sacs, de trousses en cuir, de nœuds papillon et de sacs (minimums de 191 à 1 000 pièces ou 280 à 3 000 €).",
    summary:
      "3 produits étudiés, 1 à tester (candidat faible), 2 déconseillés. Le seul candidat est le lot de 12 bandanas 100 % coton 50 × 50 cm d'un grossiste de Saint-Ouen : 24 € les 12 (2 € pièce), une seule couleur par lot de 12, port non affiché (estimé 6 €, soit ≈ 30 € le test, à la limite du plafond) ou 24 € en remise en main propre à Paris. Face au bandana coton Urban Outfitters à 7 € et au Levi's à 11 €, un bandana sans marque ne se vendra pas seul à 8 € : vente en lot de 2 vers 8 €, marge brute ≈ 3 € par lot. Déconseillés : le mix de 50 cravates et nœuds papillon (25 € + port Allemagne estimé 12 € = 37 €, au-dessus du plafond ; soie et état non confirmés) et le lot de 133 colliers fantaisie (35 € hors port, métaux non indiqués).",
    sources_checked: [
      { url: "https://www.destockplus.com/boutique-grossiste-soldeo66.html", label: "Destockplus : boutique Soldeo (page 1)", result: "lu", note: "Relue : aucune nouvelle annonce d'accessoire depuis le 07/12." },
      { url: "https://www.destockplus.com/boutique-grossiste-2-soldeo66.html", label: "Destockplus : boutique Soldeo (page 2)", result: "lu", note: "25 annonces : jupes, escarpins, shorts de rugby, palettes ; rien sous 30 € port compris." },
      { url: "https://www.destockplus.com/acheter/c-643277-lot-de-24-jupes-divers-pour-femmes.html", label: "Destockplus : 24 jupes femme (Soldeo)", result: "lu", note: "30 € + port sur devis : au-dessus du plafond ; tailles et matières non indiquées." },
      { url: "https://www.destockplus.com/acheter/c-639205-15-paires-d-escarpins-et-bottines.html", label: "Destockplus : 15 paires d'escarpins et bottines (Soldeo)", result: "lu", note: "23 € + port sur devis ; 15 paires pèsent lourd : port probablement au-delà de 7 €." },
      { url: "https://www.destockplus.com/acheter/c-635357-lot-19-shorts-rugby-en-coton.html", label: "Destockplus : 19 shorts de rugby (Soldeo)", result: "lu", note: "Tailles « du 24 au 40 et L » : public adulte ou enfant non précisé, écarté." },
      { url: BANDANA, label: "Destockplus : bandanas 100 % coton (grossiste-corner)", result: "partiel", note: "Page servie depuis une copie du 13/10/2026 : prix à reconfirmer auprès du vendeur." },
      { url: TIES_MIX, label: "Destockplus : mix de cravates et nœuds papillon (Megastock)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-893828-lot-de-noeuds-papillon-neuf.html", label: "Destockplus : nœuds papillon (Lyon)", result: "lu", note: "3 € pièce, minimum 191 pièces : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-956358-cravates-noeud-papillon-assorties.html", label: "Destockplus : nœuds papillon (Chine)", result: "lu", note: "Minimum 1 000 pièces : hors budget." },
      { url: NECKLACES, label: "Destockplus : 133 colliers fantaisie (Belgique)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-796541-lot-de-37-paires-de-mitaines-hivers.html", label: "Destockplus : 37 paires de mitaines", result: "lu", note: "32 € hors port, sans étiquette : au-dessus du plafond." },
      { url: "https://www.destockplus.com/acheter/c-546786-lot-de-20-paires-de-boucles-d-oreilles.html", label: "Destockplus : 20 paires de boucles d'oreilles", result: "lu", note: "60 € + 6 € de port : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-944890-lots-portes-cles.html", label: "Destockplus : porte-clés hibou", result: "lu", note: "Minimum 1 000 pièces par référence." },
      { url: "https://www.destockplus.com/acheter/c-531147-lot-accroche-sac-2-50-piece-pochettes.html", label: "Destockplus : accroche-sacs", result: "lu", note: "500 € le lot de 200." },
      { url: "https://www.destockplus.com/acheter/c-854101-lot-de-50-trousses-de-toilette.html", label: "Destockplus : trousses de toilette en cuir", result: "lu", note: "280 € HT le lot de 20 (titre contradictoire : 50)." },
      { url: "https://www.destockplus.com/acheter/c-973334-lot-de-sacs-et-accessoires-ethniques.html", label: "Destockplus : sacs et accessoires ethniques", result: "lu", note: "800 € : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-929356-lot-paniers-et-pochettes.html", label: "Destockplus : paniers et pochettes", result: "lu", note: "3 000 € : hors budget." },
      { url: UO_BANDANA, label: "Urban Outfitters France : foulard bandana en coton", result: "lu" },
      { url: LEVIS_BANDANA, label: "Levi's France : bandana Paisley", result: "lu" },
      { url: PRIMARK_TIE, label: "Primark Belgique : cravate classique", result: "lu" },
      { url: ZALANDO_TIES, label: "Zalando : cravates homme (page 2)", result: "partiel", note: "Page servie depuis une copie du 19/10/2026." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur les prix Urban Outfitters, Levi's, Primark et Zalando.",
      "Aucun des trois vendeurs n'affiche de frais de port : ils sont estimés (6 € pour les bandanas, 12 € pour les cravates depuis l'Allemagne, 10 € pour les colliers depuis la Belgique). Confiance faible : demandez un devis avant toute commande.",
      "La page des bandanas a été servie depuis une copie du 13/10/2026 : prix et disponibilité sont à reconfirmer.",
      "Destockplus n'indique pas si les prix sont HT ou TTC. Les notes des vendeurs vont de 2,4 à 2,8 sur 5.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les 6 lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-grossiste-corner",
      name: "grossiste-corner (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes:
        "Grossiste à Saint-Ouen (93400), inscrit sur Destockplus depuis le 06/11/2013, note 2,4/5. Remise en main propre à Paris (République ou Gare du Nord) ; envoi non chiffré sur la page.",
    },
    {
      ref: "destockplus-megastock",
      name: "Megastock GmbH (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "Allemagne",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 50,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Déstockeur à Villingen-Schwenningen (Allemagne), note 2,8/5. Vente dans l'UE : pas de douane. Port non affiché.",
    },
    {
      ref: "destockplus-cath215",
      name: "Cath215 (vendeuse sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "Belgique",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeuse à Neupré (Belgique), inscrite le 19/03/2026, note 2,6/5. Vente dans l'UE : pas de douane. Port non affiché.",
    },
  ],
  items: [
    {
      ref: "2026-12-08-lot-12-bandanas-coton",
      name: "Lot de 12 bandanas 100 % coton 50 × 50 cm",
      category: "Accessoires de mode",
      verdict: "a_tester",
      supplier_ref: "destockplus-grossiste-corner",
      supplier_name: "grossiste-corner, Saint-Ouen (93) (Destockplus)",
      supplier_url: BANDANA,
      reference_image_url: null,
      reference_image_note: null,
      // 24 € les 12 (palier « 12 = 24 euros »)
      unit_price_min_cents: 200,
      unit_price_max_cents: 200,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Bandanas 100 % coton de 50 × 50 cm, 20 coloris au choix, minimum 12 par couleur. Paliers affichés : 12 pour 24 €, 24 pour 36 €, 100 pour 100 €, 200 pour 180 €. Port non affiché (estimé 6 €) ; remise en main propre possible à Paris (République ou Gare du Nord), ce qui ramène le test à 24 €. Revient ≈ 2,50 € pièce avec le port estimé. Idée de vente : lots de 2 bandanas vers 8 €.",
      characteristics: [
        { label: "Matière", value: "100 % coton (annonce)", status: "confirme" },
        { label: "Dimensions", value: "50 × 50 cm (annonce)", status: "confirme" },
        { label: "Coloris", value: "20 au choix, minimum 12 par couleur (annonce)", status: "confirme" },
        { label: "État", value: "Non indiqué sur la page", status: "non_verifie" },
        { label: "Motif", value: "Non affiché (paisley ou uni ?)", status: "non_verifie" },
      ],
      availability: "Quantité affichée : 10 000. Page lue dans une copie du 13/10/2026 : à reconfirmer.",
      competition: [
        {
          label: "Urban Outfitters France : foulard bandana en coton UO",
          url: UO_BANDANA,
          price_cents: 700,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Produit de marque, dimensions non affichées : même catégorie, pas le même produit.",
        },
        {
          label: "Levi's France : bandana Paisley 100 % coton 50 × 50 cm",
          url: LEVIS_BANDANA,
          price_cents: 1100,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Soldé (prix barré 15 €). Mêmes matière et dimensions, mais produit de marque.",
        },
      ],
      analysis: {
        potential:
          "Faible. Revient ≈ 2,50 € pièce. Vendus par 2 vers 8 €, les 12 bandanas donneraient 6 lots, soit ≈ 48 € de chiffre d'affaires pour ≈ 30 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Urban Outfitters et Levi's en vendent, signe d'un intérêt mode réel pour l'article.",
        positioning: "Un bandana sans marque ne peut pas dépasser le bandana Urban Outfitters à 7 € : la vente en lot de 2 est la seule façon d'atteindre le prix plancher de 8 €.",
        seasonality: "Plutôt printemps et été (festivals, cheveux) ; demande probablement creuse en décembre.",
        score: 2,
      },
      risks: [
        "Test à ≈ 30 € avec le port estimé, soit la limite du plafond : demandez le port exact, ou une remise en main propre à Paris si l'un de vous y passe.",
        HT_RISK,
        "Une seule couleur par lot de 12 : choisissez un coloris neutre (noir, rouge ou bleu marine) plutôt qu'un coloris tendance risqué.",
        "Vérifiez à réception l'absence de logo ou de motif de marque (contrefaçon).",
        "Note du vendeur 2,4/5 : demandez une photo avant de payer.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : bandanas 100 % coton (grossiste-corner)", url: BANDANA, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Urban Outfitters : bandana coton 7 €", url: UO_BANDANA, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Levi's : bandana Paisley 11 €", url: LEVIS_BANDANA, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale:
          "Vendre en lots de 2 bandanas vers 8 € (plancher du projet), sous le prix d'un seul bandana de marque (7 € chez Urban Outfitters, 11 € chez Levi's). Ne commandez que si le port est confirmé à 6 € ou moins.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot de 2 bandanas 100 % coton, neufs",
        description:
          "Lot de 2 bandanas en coton, à porter dans les cheveux, autour du cou ou noués à un sac.\n\nArticles neufs, vendus par un professionnel.\n\nMatière : 100 % coton\nDimensions : [à mesurer à réception]\nCouleur : [à préciser à réception]\nMotif : [à préciser à réception]\n\nEnvoi rapide.",
        features: ["100 % coton", "Lot de 2"],
        keywords: ["bandana", "foulard cheveux", "bandana coton", "foulard cou", "accessoire cheveux"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-08-mix-50-cravates-noeuds-papillon",
      name: "Mix de 50 cravates et nœuds papillon (déstockage)",
      category: "Accessoires de mode",
      verdict: "deconseille",
      supplier_ref: "destockplus-megastock",
      supplier_name: "Megastock GmbH, Villingen-Schwenningen (Allemagne) (Destockplus)",
      supplier_url: TIES_MIX,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 50,
      unit_price_max_cents: 50,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 50,
      test_quantity: 50,
      inbound_shipping_cents: 1200,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Mix de cravates (environ 70 %) et de nœuds papillon, 0,50 € pièce, minimum 50 pièces, poids moyen annoncé 2,5 kg, coloris variés. L'annonce parle de « soie de qualité » sans composition par pièce. Port depuis l'Allemagne non affiché, estimé à 12 € pour 2,5 kg : test ≈ 37 €. Déconseillé : au-dessus du plafond de 30 €, état (neuf ou non) non indiqué, soie non confirmée.",
      characteristics: [
        { label: "Composition du lot", value: "≈ 70 % de cravates, le reste en nœuds papillon (annonce)", status: "confirme" },
        { label: "Poids du lot", value: "2,5 kg en moyenne (annonce)", status: "confirme" },
        { label: "Matière", value: "« Soie de qualité » citée sans composition par pièce", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
        { label: "Marques", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "50 pièces affichées ; annonce non datée.",
      competition: [
        {
          label: "Primark Belgique : cravate classique noire, polyester",
          url: PRIMARK_TIE,
          price_cents: 500,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Cravate de base en polyester : repère bas.",
        },
        {
          label: "Zalando : Pier One cravate noire",
          url: ZALANDO_TIES,
          price_cents: 1499,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Cravate la moins chère de la page 2 (copie du 19/10/2026).",
        },
      ],
      analysis: {
        potential: "Revient ≈ 0,74 € pièce avec le port estimé. Marge unitaire théorique large, mais le test dépasse le plafond de 30 €.",
        demand: "Non mesurée. La cravate est un achat ponctuel (mariages, entretiens, fêtes de fin d'année).",
        positioning: "Entre la cravate Primark à 5 € et les cravates d'entrée de gamme à 15 € : une cravate en soie vérifiée pourrait viser 8 à 10 €.",
        seasonality: "Fêtes de fin d'année puis saison des mariages (printemps et été).",
        score: 2,
      },
      risks: [
        "Test ≈ 37 € avec le port estimé : au-dessus du plafond de 30 €. À revoir seulement si le vendeur accepte 30 pièces ou un port de 5 € au plus.",
        "N'annoncez jamais « soie » sans étiquette de composition sur la pièce.",
        "État non indiqué : demandez si les pièces sont neuves et étiquetées. Vinted Pro n'est prévu ici que pour du neuf.",
        "Vérifiez à réception l'absence de logo ou d'étiquette de marque copiée (contrefaçon).",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : mix de cravates et nœuds papillon (Megastock)", url: TIES_MIX, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Primark : cravate classique 5 €", url: PRIMARK_TIE, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Zalando : cravates homme", url: ZALANDO_TIES, kind: "concurrence", observed_at: AT, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : le test dépasse le plafond de 30 € et l'état des pièces n'est pas indiqué.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-08-lot-133-colliers-fantaisie",
      name: "Lot de 133 colliers fantaisie colorés (fin de stock)",
      category: "Bijoux fantaisie",
      verdict: "deconseille",
      supplier_ref: "destockplus-cath215",
      supplier_name: "Cath215, Neupré (Belgique) (Destockplus)",
      supplier_url: NECKLACES,
      reference_image_url: null,
      reference_image_note: null,
      // 35 € le lot de 133, soit 26 centimes pièce (arrondi)
      unit_price_min_cents: 26,
      unit_price_max_cents: 26,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 133,
      test_quantity: 133,
      inbound_shipping_cents: 1000,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de 133 colliers fantaisie colorés, neufs, fin de stock, emballés à la pièce dans leur emballage d'origine, 35 € le lot. Port depuis la Belgique non affiché, estimé à 10 € : test ≈ 45 €. Déconseillé : au-dessus du plafond de 30 € même sans port, et composition des métaux inconnue.",
      characteristics: [
        { label: "État", value: "Neuf, fin de stock, emballé à la pièce (annonce)", status: "confirme" },
        { label: "Nombre de pièces", value: "133 (annonce)", status: "confirme" },
        { label: "Type", value: "Colliers fantaisie colorés (annonce)", status: "confirme" },
        { label: "Matières et métaux", value: "Non indiqués", status: "non_verifie" },
        { label: "Marques", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "133 pièces affichées ; annonce non datée.",
      competition: [],
      analysis: {
        potential: "Non évaluable sous le plafond : le lot coûte 35 € avant port.",
        demand: "Non mesurée. Aucun prix concurrent relevé ce jour.",
        positioning: "Bijou fantaisie sans marque : vente probable en lots de plusieurs colliers.",
        seasonality: "Cadeaux de fin d'année ; printemps et été.",
        score: 1,
      },
      risks: [
        "Test ≈ 45 € avec le port estimé : au-dessus du plafond de 30 €.",
        "Bijoux fantaisie : le règlement REACH limite le nickel, le cadmium et le plomb dans les bijoux. Sans composition des métaux, ne vendez pas et n'annoncez aucune mention « sans nickel » ou « hypoallergénique ».",
        "Vendeuse inscrite en mars 2026, note 2,6/5 : demandez des photos du lot avant tout paiement.",
        HT_RISK,
      ],
      sources: [
        { label: "Destockplus : 133 colliers fantaisie (Cath215)", url: NECKLACES, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : lot au-dessus du plafond de 30 € et composition des métaux inconnue.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
