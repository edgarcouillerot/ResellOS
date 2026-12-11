import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 11/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 10/12 : petits lots de déstockage vendus depuis la France
 * sur Destockplus (pas de douane), trouvés par recherche web « destockplus lot … ».
 * Nouveaux rayons : collants, bérets et chapeaux, nœuds papillon.
 */
const AT = "2026-12-11T05:30:00.000Z";
/** La fiche DIM opaque n'a été servie que dans une copie enregistrée le 24/10/2026. */
const AT_DIM_OPAQUE = "2026-10-24T14:38:00.000Z";

const TEXTILE_RISK =
  "Textile, chaussure ou accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : le coût de revient retient donc le prix + 20 % de TVA. À demander au vendeur avant de commander.";

const MIN_RISK =
  "Le vendeur n'affiche ni minimum de commande ni port pour une petite quantité : le test suppose qu'il accepte de vendre quelques pièces. Demandez un devis avant de payer.";

const PLUMETIS = "https://www.destockplus.com/acheter/c-924742-collants-fantaisie-plumetis-noir.html";
const OPAQUE = "https://www.destockplus.com/acheter/c-924522-collants-d-hiver-femme-haut-de.html";
const FEUTRE = "https://www.destockplus.com/acheter/c-620564-chapeaux-feutre.html";
const NOEUDS = "https://www.destockplus.com/acheter/c-893828-lot-de-noeuds-papillon-neuf.html";
const ECUA = "https://www.destockplus.com/acheter/c-474427-lot-de-12-chapeaux-neufs.html";
const DIM_PLUMETIS = "https://www.laredoute.fr/ppdp/prod-541723745.aspx";
const DIM_OPAQUE = "https://www.laredoute.fr/ppdp/prod-503032121.aspx";
const PERRIN_PLUMETIS = "https://manufacture-perrin.com/en/products/collants-femme-60d-plumetis-noir";
const CA_BERET = "https://www.c-and-a.com/fr/fr/shop/beret-basque-en-laine-2154373/3";

export const BATCH_2026_12_11: ResearchBatch = {
  run: {
    ref: "2026-12-11-planifie",
    title: "Recherche planifiée : collants plumetis, collants opaques, bérets et chapeaux en feutre, nœuds papillon",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-11T05:15:00.000Z",
    finished_at: "2026-12-11T05:55:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et TVA compris). Source principale : petits lots de déstockage sur Destockplus vendus depuis la France (pas de douane). Pistes étudiées : collants fantaisie plumetis et collants opaques d'hiver (même vendeur, Val-d'Oise), chapeaux en feutre et bérets en laine (Aubervilliers), lot de 191 nœuds papillon (Lyon), lot de 12 chapeaux en feutre de laine (Toulon). Écartés sans fiche : bijoux de sac et de portable (prix « selon quantité »), béret maille à visière (vendeur en Chine, douane), sac cabas en PP tissé (vendeur au Vietnam, aucun prix), nœud papillon décoratif à accrocher (décoration de Noël, hors cible mode).",
    summary:
      "5 produits étudiés, 2 à tester, 3 déconseillés. Meilleur candidat : les collants fantaisie plumetis noirs (taille S) à 2 € pièce, ≈ 18 € pour un test de 5 avec TVA prudente et port estimé, soit ≈ 3,60 € de revient, à revendre vers 9 € sous les plumetis DIM à 19,99 €. Deuxième piste chez le même vendeur : des collants opaques modal à 0,50 € la paire, ≈ 12 € pour 10 paires, à vendre par 2 vers 8 €. Commander les deux ensemble partagerait un seul port (≈ 24 € au total). Déconseillés : les bérets et chapeaux en feutre (unité et TVA floues, revient prudent ≈ 9,80 € contre un béret C&A à 7,99 €), les nœuds papillon (minimum de 191 pièces, 573 €) et le lot de 12 chapeaux Ecua-Andino (360 €).",
    sources_checked: [
      { url: PLUMETIS, label: "Destockplus : collants fantaisie plumetis noir taille S (auroreREV)", result: "lu" },
      { url: OPAQUE, label: "Destockplus : collants d'hiver femme haut de gamme (auroreREV)", result: "lu" },
      { url: FEUTRE, label: "Destockplus : chapeaux feutre et bérets laine (mag'on)", result: "lu", note: "Prix « 4,50 € à 6,50 € », HT/TTC et unité non précisés." },
      { url: NOEUDS, label: "Destockplus : lot de nœuds papillon neufs (ferdinandshop)", result: "lu" },
      { url: ECUA, label: "Destockplus : lot de 12 chapeaux neufs Ecua-Andino (sophieroubin)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-299839-bijoux-de-portable-bijou-sac-porte.html", label: "Destockplus : bijoux de portable et de sac (kawaiihouse)", result: "lu", note: "Prix « selon quantité », aucun montant : écarté." },
      { url: "https://www.destockplus.com/acheter/c-351154-beret-maille-a-visiere-blanc.html", label: "Destockplus : béret maille à visière blanc", result: "lu", note: "4,82 €, vendeur à Hangzhou (Chine) : port et douane en plus, écarté." },
      { url: "https://www.destockplus.com/acheter/c-852133-sac-de-courses-sac-cabas-shopping.html", label: "Destockplus : sac cabas shopping PP tissé", result: "lu", note: "Aucun prix, vendeur au Vietnam : écarté." },
      { url: "https://www.destockplus.com/acheter/c-830855-noeud-papillon-a-accrocher-bleu.html", label: "Destockplus : nœud papillon à accrocher (décoration)", result: "lu", note: "0,88 € HT, décoration de Noël : hors cible, écarté." },
      { url: "https://www.destockplus.com/acheter/c-956359-ceinture-bretelles-pour-homme-stock.html", label: "Destockplus : ceintures et bretelles homme", result: "bloque", note: "Erreur serveur à la lecture." },
      { url: "https://www.destockplus.com/acheter/c-918169-destockage-noeud-papillon-grande.html", label: "Destockplus : déstockage nœuds papillon", result: "bloque", note: "Erreur serveur à la lecture." },
      { url: "https://www.destockplus.com/acheter/c-299847-bijoux-de-portable-bijou-de-sac.html", label: "Destockplus : bijoux de portable (autre annonce)", result: "bloque", note: "Erreur serveur à la lecture." },
      { url: DIM_PLUMETIS, label: "La Redoute : DIM collant plumetis Perfect Contention 25D", result: "lu" },
      { url: DIM_OPAQUE, label: "La Redoute : DIM collant opaque velouté 50 deniers", result: "partiel", note: "Page servie dans une copie enregistrée le 24/10/2026 : prix à revérifier." },
      { url: PERRIN_PLUMETIS, label: "Manufacture Perrin : collants femme 60D plumetis noir", result: "lu" },
      { url: CA_BERET, label: "C&A France : béret basque en laine", result: "lu", note: "7,99 €, épuisé en ligne, composition non affichée." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur DIM (La Redoute), Manufacture Perrin et C&A, aucun n'étant le même produit.",
      "Aucun vendeur n'affiche de port pour une petite quantité : il est estimé à 6 € par colis. Confiance faible : demandez un devis avant toute commande.",
      "Aucune page ne dit si les prix sont HT ou TTC : le coût de revient retient le prix + 20 % de TVA (hypothèse prudente).",
      "Les collants plumetis n'existent qu'en taille S, ce qui limite la clientèle.",
      "Les annonces Destockplus ne sont pas datées. Les notes des vendeurs vont de 2,6 à 2,8 sur 5.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-aurorerev",
      name: "auroreREV / REV Society (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Marly-la-Ville (95670), site rev-society.com, inscrit le 12/05/2022, note 2,7/5. Collants annoncés fabriqués en Italie, en boîte carton. Port, minimum et HT/TTC non affichés.",
    },
    {
      ref: "destockplus-magon",
      name: "mag'on (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Aubervilliers (93300), inscrit le 18/12/2014, note 2,8/5. 4 800 pièces affichées, prix « 4,50 € à 6,50 € » sans unité ni TVA.",
    },
    {
      ref: "destockplus-ferdinandshop",
      name: "ferdinandshop (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 191,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Lyon (69004), inscrit le 17/09/2020, note 2,6/5. Commande minimale de 191 pièces.",
    },
    {
      ref: "destockplus-sophieroubin",
      name: "sophieroubin (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeuse à Toulon (83000), inscrite le 13/03/2012, note 2,7/5. Lot de 12 chapeaux vendu entier.",
    },
  ],
  items: [
    {
      ref: "2026-12-11-collants-plumetis-noir-s",
      name: "Collants fantaisie plumetis noirs, taille S",
      category: "Collants et chaussettes",
      verdict: "a_tester",
      supplier_ref: "destockplus-aurorerev",
      supplier_name: "auroreREV, Marly-la-Ville (95) (Destockplus)",
      supplier_url: PLUMETIS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 2,00 € la pièce (300 € le lot de 150), HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 200,
      unit_price_max_cents: 240,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Lot de 150 collants noirs à motif plumetis, taille S, 2 € pièce (300 € le lot), HT ou TTC non précisé. Annoncés en nylon recyclé, sans couture, fabriqués en Italie, en boîte carton avec papier de soie. Test proposé : 5 pièces à 2,40 € (TVA prudente) + port estimé 6 € = 18 €. Revient ≈ 3,60 € pièce.",
      characteristics: [
        { label: "Prix", value: "2,00 € la pièce, 300 € le lot de 150 (annonce)", status: "confirme" },
        { label: "Taille", value: "S uniquement (annonce)", status: "confirme" },
        { label: "Coloris et motif", value: "Noir, plumetis (annonce)", status: "confirme" },
        { label: "Matière", value: "« Nylon recyclé » selon l'annonce, composition exacte non indiquée", status: "non_verifie" },
        { label: "Denier", value: "Non indiqué", status: "non_verifie" },
        { label: "Origine", value: "« Fabrication italienne » selon l'annonce", status: "non_verifie" },
        { label: "Conditionnement", value: "Boîte carton et papier de soie (annonce)", status: "non_verifie" },
      ],
      availability: "150 pièces affichées ; annonce non datée ; vente à la pièce non confirmée.",
      competition: [
        {
          label: "La Redoute : DIM collant plumetis Perfect Contention 25D",
          url: DIM_PLUMETIS,
          price_cents: 1999,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Plumetis noir de marque, avec effet contention : plafond de prix, pas le même produit.",
        },
        {
          label: "Manufacture Perrin : collants femme 60D plumetis noir",
          url: PERRIN_PLUMETIS,
          price_cents: 6050,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Collant haut de gamme fabriqué en France : montre seulement que le plumetis se vend cher en marque.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 3,60 € pièce pour 5. Vendus vers 9 €, le test rapporterait ≈ 45 € de chiffre d'affaires pour 18 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Le collant fantaisie est un accessoire d'hiver et de fêtes ; la taille S unique réduit la clientèle.",
        positioning: "Collant plumetis neuf vers 9 €, moitié prix du DIM plumetis à 19,99 €, sans marque ni argument technique.",
        seasonality: "Automne-hiver et fêtes de fin d'année ; vente surtout de mi-décembre à février.",
        score: 3,
      },
      risks: [
        "Taille S seulement : précisez-la dans le titre pour éviter les retours.",
        "« Nylon recyclé » et « fabrication italienne » ne sont que des affirmations du vendeur : ne les écrivez pas sans étiquette.",
        "Le lot affiché fait 150 pièces : le vendeur peut refuser de vendre 5 pièces.",
        "Commander en même temps les collants opaques du même vendeur permet de payer un seul port.",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : collants fantaisie plumetis noir taille S (auroreREV)", url: PLUMETIS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "La Redoute : DIM collant plumetis 25D, 19,99 €", url: DIM_PLUMETIS, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Manufacture Perrin : collants 60D plumetis noir, 60,50 €", url: PERRIN_PLUMETIS, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 9 €, nettement sous les plumetis de marque (19,99 € et plus), puisque la marque et la matière ne sont pas confirmées.",
        manual_price_cents: null,
      },
      listing: {
        title: "Collant plumetis noir taille S, neuf",
        description:
          "Collant noir à motif plumetis, taille S.\n\nArticle neuf, vendu par un professionnel.\n\nComposition : [à vérifier sur l'étiquette à réception]\nDenier : [à vérifier sur l'emballage à réception]\nTaille : S\n\nEnvoi rapide.",
        features: ["Motif plumetis", "Noir", "Taille S"],
        keywords: ["collant plumetis", "collant noir", "collant fantaisie", "collant femme", "plumetis"],
        dimensions: null,
        included: ["1 paire de collants"],
      },
      notes: "Demander au vendeur : vente de 5 pièces, port, HT ou TTC, denier et composition (photo de l'étiquette).",
    },
    {
      ref: "2026-12-11-collants-opaques-modal",
      name: "Collants opaques noirs d'hiver (modal, polyamide recyclé), tailles S à XL",
      category: "Collants et chaussettes",
      verdict: "a_tester",
      supplier_ref: "destockplus-aurorerev",
      supplier_name: "auroreREV, Marly-la-Ville (95) (Destockplus)",
      supplier_url: OPAQUE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,50 € la paire, HT/TTC non précisé ; max = + 20 % de TVA
      unit_price_min_cents: 50,
      unit_price_max_cents: 60,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 10,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Collants opaques noirs pour femme, annoncés fabriqués en Italie, 65 % modal, 30 % polyamide recyclé, 5 % élasthanne, neufs en boîte carton. 0,50 € la paire (HT ou TTC non précisé), 2 380 paires : 600 S, 980 M, 600 L, 200 XL. Test proposé : 10 paires à 0,60 € (TVA prudente) + port estimé 6 € = 12 €. Revient ≈ 1,20 € la paire, à vendre par lots de 2 vers 8 €.",
      characteristics: [
        { label: "Prix", value: "0,50 € la paire (annonce)", status: "confirme" },
        { label: "Composition", value: "65 % modal, 30 % polyamide recyclé, 5 % élasthanne (annonce)", status: "non_verifie" },
        { label: "Tailles disponibles", value: "S (600), M (980), L (600), XL (200) (annonce)", status: "confirme" },
        { label: "Coloris", value: "Noir opaque (annonce)", status: "confirme" },
        { label: "Denier", value: "Non indiqué", status: "non_verifie" },
        { label: "Origine", value: "« Fabriqués en Italie » selon l'annonce", status: "non_verifie" },
      ],
      availability: "2 380 paires affichées ; annonce non datée ; vente de 10 paires non confirmée.",
      competition: [
        {
          label: "La Redoute : DIM collant opaque velouté 50 deniers",
          url: DIM_OPAQUE,
          price_cents: 999,
          condition: "neuf",
          observed_at: AT_DIM_OPAQUE,
          comparable: false,
          note: "Une paire de marque, composition différente (94 % polyamide). Prix lu dans une copie du 24/10/2026 : repère seulement.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 1,20 € la paire pour 10. Cinq lots de 2 paires vendus 8 € rapporteraient ≈ 40 € pour 12 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Le collant opaque noir est un basique d'hiver acheté en plusieurs exemplaires.",
        positioning: "Lot de 2 paires neuves vers 8 €, sous une seule paire DIM opaque à 9,99 €.",
        seasonality: "Automne-hiver ; demande plus faible à partir du printemps.",
        score: 3,
      },
      risks: [
        "Un prix de 0,50 € pour 2 380 paires vise un acheteur en gros : le vendeur peut refuser 10 paires.",
        "Composition et origine ne sont que des affirmations du vendeur : recopiez seulement l'étiquette reçue.",
        "Prenez surtout des tailles M et L, les plus demandées ; évitez le XL en test.",
        "Commander en même temps les collants plumetis du même vendeur permet de payer un seul port (≈ 24 € pour les deux tests).",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : collants d'hiver femme haut de gamme (auroreREV)", url: OPAQUE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "La Redoute : DIM collant opaque velouté 50D, 9,99 € (copie du 24/10/2026)", url: DIM_OPAQUE, kind: "concurrence", observed_at: AT_DIM_OPAQUE, status: "partiel" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre par lots de 2 paires vers 8 € : une paire seule se vendrait sous 8 €, et le lot reste moins cher qu'une paire de marque.",
        manual_price_cents: null,
      },
      listing: {
        title: "Lot de 2 collants opaques noirs neufs, taille [à préciser]",
        description:
          "Lot de 2 paires de collants opaques noirs.\n\nArticles neufs, vendus par un professionnel.\n\nComposition : [à vérifier sur l'étiquette à réception]\nDenier : [à vérifier sur l'emballage à réception]\nTaille : [à préciser à réception]\nDimensions de l'emballage : [à mesurer à réception]\n\nEnvoi rapide.",
        features: ["Opaque", "Noir", "Lot de 2 paires"],
        keywords: ["collant opaque", "collant noir", "collants hiver", "lot collants", "collant femme"],
        dimensions: null,
        included: ["2 paires de collants"],
      },
      notes: "Demander au vendeur : vente de 10 paires (5 M, 5 L), port, HT ou TTC, denier.",
    },
    {
      ref: "2026-12-11-berets-chapeaux-feutre",
      name: "Bérets en laine et chapeaux en feutre (noir, gris, marron), tailles 54 à 60",
      category: "Chapeaux et bonnets",
      verdict: "deconseille",
      supplier_ref: "destockplus-magon",
      supplier_name: "mag'on, Aubervilliers (93) (Destockplus)",
      supplier_url: FEUTRE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : « 4,50 € à 6,50 € », unité et TVA non précisées. Hypothèse prudente : 6,50 € + 20 % = 7,80 €.
      unit_price_min_cents: 450,
      unit_price_max_cents: 780,
      price_status: "estime",
      price_observed_at: AT,
      moq: null,
      test_quantity: 3,
      inbound_shipping_cents: 600,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Chapeaux en feutre et « Borsalino » noirs et marron, et bérets annoncés 100 % laine (noir, gris, marron), tailles 54 à 60 ; 4 800 pièces. Prix « 4,50 € à 6,50 € », sans unité ni TVA. Hypothèse prudente : 7,80 € TTC pièce. Test de 3 bérets ≈ 23,40 € + port estimé 6 € = 29,40 €, revient ≈ 9,80 € pièce, au-dessus d'un béret basque en laine C&A à 7,99 €.",
      characteristics: [
        { label: "Matière des bérets", value: "« Laine 100 % » selon l'annonce", status: "non_verifie" },
        { label: "Tailles", value: "54 à 60 (annonce)", status: "confirme" },
        { label: "Coloris", value: "Noir, gris, marron (annonce)", status: "confirme" },
        { label: "Prix", value: "4,50 € à 6,50 €, unité et TVA non précisées", status: "non_verifie" },
        { label: "Marque « Borsalino »", value: "Mot employé dans l'annonce, authenticité non vérifiable", status: "non_verifie" },
      ],
      availability: "4 800 pièces affichées ; annonce non datée.",
      competition: [
        {
          label: "C&A France : béret basque en laine",
          url: CA_BERET,
          price_cents: 799,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Béret de grande enseigne, épuisé en ligne, composition non affichée : montre que le prix de vente plafonne bas.",
        },
      ],
      analysis: {
        potential: "Faible : revient prudent ≈ 9,80 €, alors qu'un béret en laine de grande enseigne se vend 7,99 € neuf.",
        demand: "Non mesurée. Le béret est à la mode en hiver, mais l'offre bon marché est abondante.",
        positioning: "Ne tiendrait que si le prix réel est 4,50 € TTC à la pièce : à demander avant de reconsidérer.",
        seasonality: "Automne-hiver.",
        score: 1,
      },
      risks: [
        "Prix ambigu (fourchette sans unité ni TVA) : la marge peut être nulle.",
        "Le mot « Borsalino » dans l'annonce : marque déposée. Ne vendez jamais un chapeau sous ce nom sans preuve d'authenticité (risque de contrefaçon).",
        HT_RISK,
        MIN_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : chapeaux feutre et bérets laine (mag'on)", url: FEUTRE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "C&A France : béret basque en laine, 7,99 €", url: CA_BERET, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : avec l'hypothèse prudente, le coût de revient dépasse le prix d'un béret neuf de grande enseigne.",
        manual_price_cents: null,
      },
      listing: {},
      notes: "Piste à relancer seulement si le vendeur confirme 4,50 € TTC la pièce pour 3 bérets.",
    },
    {
      ref: "2026-12-11-noeuds-papillon-lot-191",
      name: "Nœuds papillon à attache réglable (lot minimum de 191)",
      category: "Accessoires homme",
      verdict: "deconseille",
      supplier_ref: "destockplus-ferdinandshop",
      supplier_name: "ferdinandshop, Lyon (69) (Destockplus)",
      supplier_url: NOEUDS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 3,00 € la pièce, HT/TTC non précisé, commande minimale 191
      unit_price_min_cents: 300,
      unit_price_max_cents: 300,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 191,
      test_quantity: 191,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Lot de nœuds papillon neufs à attache réglable, 3 € pièce, 191 pièces, commande minimale 191 : 573 € au minimum, hors port. Ni matière ni dimensions indiquées.",
      characteristics: [
        { label: "Attache", value: "Réglable (annonce)", status: "confirme" },
        { label: "Matière", value: "Non indiquée", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
      ],
      availability: "191 pièces, commande minimale 191.",
      competition: [],
      analysis: {
        potential: "Nul pour ce budget : le minimum de commande coûte 573 €.",
        demand: "Non mesurée. Demande ponctuelle (mariages, fêtes).",
        positioning: "À revoir seulement si le vendeur vend 5 pièces.",
        seasonality: "Fêtes de fin d'année et saison des mariages.",
        score: 1,
      },
      risks: [
        "Minimum de 191 pièces = 573 € hors port : près de six fois le budget total de 100 €.",
        "Note du vendeur 2,6/5.",
        HT_RISK,
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de nœuds papillon neufs (ferdinandshop)", url: NOEUDS, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : commande minimale de 191 pièces, très au-dessus du plafond de test.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-11-chapeaux-ecua-andino-lot-12",
      name: "Chapeaux en feutre de laine Ecua-Andino (lot de 12)",
      category: "Chapeaux et bonnets",
      verdict: "deconseille",
      supplier_ref: "destockplus-sophieroubin",
      supplier_name: "sophieroubin, Toulon (83) (Destockplus)",
      supplier_url: ECUA,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 360 € le lot de 12, « 30 euros pièce », HT/TTC non précisé
      unit_price_min_cents: 3000,
      unit_price_max_cents: 3000,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: 0,
      shipping_status: "inconnu",
      customs_duty_cents: 0,
      description:
        "Lot de 12 chapeaux neufs en feutre de laine de marque Ecua-Andino, tailles S (55 cm), M (57 cm), L (59 cm) et une cloche beige taille unique, vendu 360 € (30 € pièce), port non indiqué. Une seule pièce dépasse déjà le plafond de test de 30 € et le prix de revente visé (8 à 25 €).",
      characteristics: [
        { label: "Marque", value: "Ecua-Andino (annonce)", status: "non_verifie" },
        { label: "Matière", value: "Feutre de laine (annonce)", status: "non_verifie" },
        { label: "Tailles", value: "55, 57 et 59 cm, plus une cloche taille unique (annonce)", status: "confirme" },
      ],
      availability: "Un lot de 12.",
      competition: [],
      analysis: {
        potential: "Nul pour ce budget : 30 € pièce, au-dessus du prix de revente visé.",
        demand: "Non mesurée.",
        positioning: "Hors cible du projet (revente entre 8 et 25 €).",
        seasonality: "Automne-hiver.",
        score: 1,
      },
      risks: [
        "Lot de 360 € : plus de trois fois le budget total de 100 €.",
        "Article encombrant à expédier (chapeau à bord).",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de 12 chapeaux neufs Ecua-Andino (sophieroubin)", url: ECUA, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : prix unitaire de 30 € et lot de 360 €, hors budget.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
