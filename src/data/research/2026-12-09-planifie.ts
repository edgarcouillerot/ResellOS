import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 09/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Suite des lots du 06/12 au 08/12 : petits lots de déstockage vendus depuis la France
 * sur Destockplus (pas de douane), trouvés par recherche web « destockplus lot … ».
 */
const AT = "2026-12-09T05:50:00.000Z";

const TEXTILE_RISK =
  "Textile et accessoire de mode : vérifiez si l'article relève de la filière REP des textiles et chaussures (Refashion) avant de vendre en volume.";

const HT_RISK =
  "La page Destockplus ne dit pas si le prix est HT ou TTC. Sur un site entre professionnels, un prix HT est probable : il faudrait alors ajouter 20 % de TVA. À demander au vendeur avant de commander.";

const TOTE = "https://www.destockplus.com/acheter/c-937551-totebag-soufflet-ecru-coton-recycle.html";
const CARD_RFID = "https://www.destockplus.com/acheter/c-851763-lot-de-porte-cartes-en-cuir-avec.html";
const VINYL_POUCH = "https://www.destockplus.com/acheter/c-957993-lot-de-10-trousses-vinyle-noir.html";
const HEDEN_SLEEVE = "https://www.destockplus.com/acheter/c-563279-housse-neoprene-heden-13-3-bleu.html";
const ND_TOTE = "https://www.natureetdecouvertes.com/outdoor/piquenique-lunchbox/glaciere-sac-isotherme/totebag-coton-recycle-150g-98422130";
const PERRIN_TOTE = "https://manufacture-perrin.com/en/products/tote-bag-en-coton-ecru";
const GIFI_SMALL_GOODS =
  "https://www.gifi.fr/loisirs/bagagerie-et-vetements/bagagerie-et-maroquinerie/sac-et-petite-maroquinerie/trousse-de-maquillage-a-message-noir/000000000000610589.html";
const PEARL_RFID = "https://www.pearl.fr/article/NX9444/portefeuille-anti-rfid-special-voyage";

export const BATCH_2026_12_09: ResearchBatch = {
  run: {
    ref: "2026-12-09-planifie",
    title: "Recherche planifiée : tote bag recyclé, porte-cartes RFID, trousses vinyle et housses néoprène",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-09T05:32:00.000Z",
    finished_at: "2026-12-09T06:05:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port et import compris). Source principale : petits lots de déstockage sur Destockplus vendus depuis la France (pas de douane). Pistes étudiées : tote bag à soufflet en coton recyclé (Loire), porte-cartes en cuir avec doublure anti-RFID (Haute-Savoie), trousses en vinyle noir (Nice), housses néoprène Heden 13,3 pouces (Seine-Saint-Denis). Écartés sans fiche : casquettes et bobs brodés à 0,40 € (12 000 pièces, minimum non indiqué, public homme, femme et enfant mélangé), lot de 20 bracelets « cuir » (annonce de 2011, matière non confirmée), sacs bandoulière lyberta (11,58 € HT pièce, commande minimum 200 €), patchs thermocollants (1 600 € le lot de 3 002), porte-cartes magnétiques MagSafe (prix « dégressif » sans chiffre).",
    summary:
      "4 produits étudiés, 1 à tester (candidat faible et conditionnel), 3 déconseillés. Le seul candidat est le tote bag écru à soufflet en coton recyclé annoncé « Made in France » : 3,57 € pièce (175 € le lot de 49), soit ≈ 26 € pour un test de 5 avec un port estimé à 8 €, à condition que le vendeur accepte de vendre 5 pièces au lieu du lot entier (minimum non indiqué). Face au totebag Nature & Découvertes fabriqué en France à 9,90 € neuf, un tote sans marque se vendra vers 8 € : marge brute ≈ 3 € pièce. Déconseillés : les porte-cartes RFID (8,50 € pièce, marge trop faible face aux porte-cartes RFID GiFi à 2,99 €, cuir non confirmé), les trousses en vinyle (prix ambigu, probablement 80 € le carton de 10, carton de 9 kg) et les housses néoprène Heden (minimum 50 pièces, soit 175 €).",
    sources_checked: [
      { url: TOTE, label: "Destockplus : totebag à soufflet écru en coton recyclé (LesGambelles)", result: "lu" },
      { url: CARD_RFID, label: "Destockplus : porte-cartes en cuir avec protection RFID (Anhitec)", result: "lu" },
      { url: VINYL_POUCH, label: "Destockplus : lot de 10 trousses vinyle noir (TCARAVACA)", result: "lu", note: "Prix affiché « 80,00 € » pour une quantité de 500 sans unité : ambigu." },
      { url: HEDEN_SLEEVE, label: "Destockplus : housse néoprène Heden 13,3 pouces (PCA France)", result: "lu" },
      { url: "https://www.destockplus.com/acheter/c-330138-lot-de-casquette-et-bob-brode.html", label: "Destockplus : casquettes et bobs brodés", result: "lu", note: "0,40 € pièce, 12 000 pièces, minimum et port non indiqués, public enfant inclus : écarté." },
      { url: "https://www.destockplus.com/acheter/c-408724-lot-de-20-bracelets-homme-cuir.html", label: "Destockplus : lot de 20 bracelets homme cuir", result: "lu", note: "Annonce « printemps été 2011 », cuir non confirmé : écarté." },
      { url: "https://www.destockplus.com/acheter/c-528592-lot-de-2-sacs-en-bandouliere-neutre.html", label: "Destockplus : lot de 2 sacs bandoulière (lyberta)", result: "lu", note: "11,58 € HT pièce, commande minimum 200 € : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-470501-lot-patch-ecusson-tissu-broderie.html", label: "Destockplus : patchs thermocollants", result: "lu", note: "1 600 € TTC le lot de 3 002 : hors budget." },
      { url: "https://www.destockplus.com/acheter/c-960949-porte-cartes-magnetique-en-cuir.html", label: "Destockplus : porte-cartes magnétique MagSafe", result: "lu", note: "Prix « dégressif selon qté » sans chiffre : écarté." },
      { url: "https://www.destockplus.com/acheter/c-917649-totebag-en-coton-avec-message-pour.html", label: "Destockplus : totebag en coton avec message", result: "partiel", note: "Redirigé vers l'accueil du site : annonce probablement retirée." },
      { url: ND_TOTE, label: "Nature & Découvertes : totebag coton recyclé 150 g", result: "lu" },
      { url: PERRIN_TOTE, label: "Manufacture Perrin : tote bag en coton écru", result: "lu" },
      { url: GIFI_SMALL_GOODS, label: "GiFi : sacs et petite maroquinerie (page 1)", result: "lu" },
      { url: PEARL_RFID, label: "Pearl : portefeuille anti-RFID spécial voyage", result: "lu" },
      { url: "https://www.laredoute.fr/lndng/ctlg.aspx?artcl=porte-cartes-cuir-rfid", label: "La Redoute : porte-cartes cuir RFID", result: "bloque", note: "Erreur du site à la lecture." },
      { url: "https://www.primark.com/fr-fr/p/trousse-maquillage-zippee-en-boucle-noir-991113720804", label: "Primark France : trousse zippée", result: "bloque", note: "Erreur du site à la lecture." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet)." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur Nature & Découvertes, Manufacture Perrin, GiFi et Pearl.",
      "Aucun des quatre vendeurs n'affiche de frais de port pour une petite quantité : ils sont estimés (8 € pour 5 totes, 5 € pour 3 porte-cartes, 15 € pour un carton de 9 kg, 10 € pour 50 housses). Confiance faible : demandez un devis avant toute commande.",
      "Le vendeur du tote bag n'indique pas de minimum de commande ; le prix de 175 € vaut pour le lot de 49. Le test de 5 pièces suppose qu'il accepte de vendre au détail.",
      "Destockplus n'indique pas toujours si les prix sont HT ou TTC. Les notes des vendeurs vont de 2,4 à 3,2 sur 5.",
      "Aucune source Alibaba n'a été utilisée ce jour : avec un port Chine estimé à 15 € et la douane, les lots précédents n'ont jamais tenu sous 30 €.",
    ],
  },
  suppliers: [
    {
      ref: "destockplus-lesgambelles",
      name: "LesGambelles (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Boisset-lès-Montrond (42210), inscrit le 05/12/2023, note 2,4/5. Port et minimum non affichés.",
    },
    {
      ref: "destockplus-anhitec",
      name: "Anhitec (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: null,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Société à Argonay (74370), inscrite le 30/07/2018, note 2,7/5. Lot de 70 affiché « port France compris ».",
    },
    {
      ref: "destockplus-tcaravaca",
      name: "TCARAVACA (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 10,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Vendeur à Nice (06200), inscrit le 17/07/2025, note 2,8/5. Minimum 1 carton de 10 pièces. Port non affiché.",
    },
    {
      ref: "destockplus-pca-france",
      name: "PCA France (vendeur sur Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 50,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Grossiste informatique fondé en 1999 à Noisy-le-Grand (93), inscrit le 14/04/2009, note 3,2/5. Port non affiché.",
    },
  ],
  items: [
    {
      ref: "2026-12-09-tote-bag-soufflet-coton-recycle",
      name: "Tote bag écru à soufflet en coton recyclé (annoncé « Made in France »)",
      category: "Sacs",
      verdict: "a_tester",
      supplier_ref: "destockplus-lesgambelles",
      supplier_name: "LesGambelles, Boisset-lès-Montrond (42) (Destockplus)",
      supplier_url: TOTE,
      reference_image_url: null,
      reference_image_note: null,
      // 175 € le lot de 49, soit 3,57 € l'unité (affiché)
      unit_price_min_cents: 357,
      unit_price_max_cents: 357,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 5,
      inbound_shipping_cents: 800,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Tote bag écru à soufflet, 156 g/m², composition annoncée 54 % coton recyclé, 28 % polyester recyclé, 14 % PES recyclé, 4 % autres fibres recyclées, titre « Made in France ». 3,57 € l'unité, 175 € le lot de 49 ; minimum et port non affichés. Test proposé : 5 pièces + port estimé 8 € ≈ 26 €, seulement si le vendeur accepte de vendre au détail. Revient ≈ 5,17 € pièce.",
      characteristics: [
        { label: "Couleur", value: "Écru (annonce)", status: "confirme" },
        { label: "Grammage", value: "156 g/m² (annonce)", status: "confirme" },
        { label: "Composition", value: "54 % coton recyclé, 28 % polyester recyclé, 14 % PES recyclé, 4 % AF recyclé (annonce)", status: "confirme" },
        { label: "Origine", value: "« Made in France » dans le titre, sans étiquette visible", status: "non_verifie" },
        { label: "Dimensions", value: "Non indiquées", status: "non_verifie" },
        { label: "État", value: "Non indiqué (« totebag résistant »)", status: "non_verifie" },
      ],
      availability: "49 pièces affichées ; annonce non datée.",
      competition: [
        {
          label: "Nature & Découvertes : totebag coton recyclé 150 g, fabriqué en France",
          url: ND_TOTE,
          price_cents: 990,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "38 × 38 × 42 cm, Origine France Garantie, sans soufflet mentionné : produit proche, pas identique.",
        },
        {
          label: "Manufacture Perrin : tote bag en coton écru",
          url: PERRIN_TOTE,
          price_cents: 1000,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "100 % coton Oeko-Tex, imprimé en France, produit de marque.",
        },
      ],
      analysis: {
        potential:
          "Faible. Revient ≈ 5,17 € pièce pour 5. Vendu vers 8 €, le test de 5 rapporterait ≈ 40 € de chiffre d'affaires pour ≈ 26 € (estimation, demande Vinted non mesurée).",
        demand: "Non mesurée : aucune donnée Vinted. Le tote bag écru est très courant, donc beaucoup d'offre concurrente.",
        positioning: "Sous les totes fabriqués en France de Nature & Découvertes (9,90 €) et Manufacture Perrin (10 €), avec l'argument du soufflet et des fibres recyclées.",
        seasonality: "Toute l'année ; pic probable au printemps et à la rentrée.",
        score: 2,
      },
      risks: [
        "Le vendeur ne précise pas s'il vend à l'unité : le prix de 175 € vaut pour les 49 pièces. Ne commandez que s'il accepte 5 pièces et donne un port de 8 € au plus.",
        "N'écrivez « Fabriqué en France » dans l'annonce que si l'étiquette le confirme à réception.",
        "Dimensions non indiquées : demandez-les avant de payer, un tote trop petit se vend mal.",
        HT_RISK,
        "Note du vendeur 2,4/5 : demandez une photo avant de payer.",
        TEXTILE_RISK,
      ],
      sources: [
        { label: "Destockplus : totebag à soufflet écru (LesGambelles)", url: TOTE, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Nature & Découvertes : totebag coton recyclé 9,90 €", url: ND_TOTE, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Manufacture Perrin : tote bag écru 10 €", url: PERRIN_TOTE, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale:
          "Vendre vers 8 € (plancher du projet), sous les totes fabriqués en France à 9,90 € et 10 € neufs, puisque l'article n'a pas de marque.",
        manual_price_cents: null,
      },
      listing: {
        title: "Tote bag écru à soufflet, fibres recyclées, neuf",
        description:
          "Tote bag écru avec soufflet, pratique pour les courses, les cours ou le quotidien.\n\nArticle neuf, vendu par un professionnel.\n\nComposition : [à vérifier sur l'étiquette à réception]\nOrigine : [à vérifier sur l'étiquette à réception]\nDimensions : [à mesurer à réception]\n\nEnvoi rapide.",
        features: ["Soufflet", "Couleur écru"],
        keywords: ["tote bag", "sac cabas", "tote bag écru", "sac en toile", "sac recyclé"],
        dimensions: null,
        included: [],
      },
      notes: null,
    },
    {
      ref: "2026-12-09-porte-cartes-cuir-rfid",
      name: "Porte-cartes « finition cuir » avec doublure anti-RFID, 11 × 7 cm",
      category: "Petite maroquinerie",
      verdict: "deconseille",
      supplier_ref: "destockplus-anhitec",
      supplier_name: "Anhitec, Argonay (74) (Destockplus)",
      supplier_url: CARD_RFID,
      reference_image_url: null,
      reference_image_note: null,
      unit_price_min_cents: 850,
      unit_price_max_cents: 850,
      price_status: "consulte",
      price_observed_at: AT,
      moq: null,
      test_quantity: 3,
      inbound_shipping_cents: 500,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Porte-cartes 11 × 7 × 0,5 cm, « finition cuir », doublure anti-RFID, 35 noirs et 35 marron clair. 8,50 € pièce, 625 € le lot de 70 port France compris ; vente à l'unité non indiquée. Prix public conseillé par le vendeur : 24,99 € TTC. Test de 3 avec port estimé 5 € ≈ 30,50 €. Déconseillé : au-dessus du plafond, marge trop faible et cuir non confirmé.",
      characteristics: [
        { label: "Dimensions", value: "11 × 7 × 0,5 cm (annonce)", status: "confirme" },
        { label: "Coloris", value: "35 noirs, 35 marron clair (annonce)", status: "confirme" },
        { label: "Matière", value: "« Finition cuir » : cuir véritable non confirmé", status: "non_verifie" },
        { label: "Protection RFID", value: "Doublure anti-RFID annoncée, efficacité non testée", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "70 pièces affichées ; annonce non datée.",
      competition: [
        {
          label: "GiFi : porte-carte gris anti-RFID polyuréthane",
          url: GIFI_SMALL_GOODS,
          price_cents: 299,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Polyuréthane, pas du cuir : repère bas qui tire le prix perçu vers le bas.",
        },
        {
          label: "Pearl : portefeuille anti-RFID spécial voyage XCase",
          url: PEARL_RFID,
          price_cents: 995,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Synthétique aspect cuir, 20 × 12 cm, 6 cartes : plus grand.",
        },
      ],
      analysis: {
        potential: "Revient ≈ 10,17 € pièce pour 3. Vendu 12 à 15 €, la marge brute serait de 2 à 5 € pièce, sans certitude sur le cuir.",
        demand: "Non mesurée. Le porte-cartes RFID est vendu dès 2,99 € en polyuréthane chez GiFi.",
        positioning: "Seul un cuir véritable confirmé justifierait 15 € ou plus ; le prix conseillé de 24,99 € vient du vendeur, pas du marché.",
        seasonality: "Cadeaux de fin d'année ; achat courant le reste de l'année.",
        score: 1,
      },
      risks: [
        "Test ≈ 30,50 € avec le port estimé : au-dessus du plafond de 30 €, et la vente à l'unité n'est pas confirmée.",
        "N'annoncez jamais « cuir véritable » ni « protection RFID » sans preuve : ce serait une caractéristique non confirmée.",
        "Concurrence très bon marché (GiFi 2,99 € en polyuréthane) : un acheteur Vinted comparera.",
        HT_RISK,
      ],
      sources: [
        { label: "Destockplus : porte-cartes cuir RFID (Anhitec)", url: CARD_RFID, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "GiFi : porte-carte anti-RFID 2,99 €", url: GIFI_SMALL_GOODS, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Pearl : portefeuille anti-RFID 9,95 €", url: PEARL_RFID, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : test au-dessus du plafond et marge trop faible face aux porte-cartes RFID à 2,99 €.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-09-trousses-vinyle-noir",
      name: "Trousse / sac de soirée en vinyle noir 30 × 20 × 10 cm, finitions dorées",
      category: "Sacs",
      verdict: "deconseille",
      supplier_ref: "destockplus-tcaravaca",
      supplier_name: "TCARAVACA, Nice (06) (Destockplus)",
      supplier_url: VINYL_POUCH,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : « 80,00 € » pour une quantité de 500, sans unité. Lecture retenue : 80 € le carton de 10.
      unit_price_min_cents: 800,
      unit_price_max_cents: 800,
      price_status: "estime",
      price_observed_at: AT,
      moq: 10,
      test_quantity: 10,
      inbound_shipping_cents: 1500,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Trousse en vinyle noir sans doublure, type sac de soirée, zip XXL en plastique, tirette en métal doré en forme de croix, dragonne amovible, 30 × 20 × 10 cm, aucun marquage. Minimum 1 carton de 10 pièces (9 kg, 69 × 37 × 22 cm). Le prix affiché « 80,00 € » pour une quantité de 500 n'a pas d'unité : la lecture la plus probable, vu le titre « Lot de 10 », est 80 € le carton, soit 8 € pièce. Test ≈ 95 € avec un port estimé à 15 € : déconseillé.",
      characteristics: [
        { label: "Dimensions", value: "30 × 20 × 10 cm (annonce)", status: "confirme" },
        { label: "Matière", value: "Vinyle noir, sans doublure (annonce)", status: "confirme" },
        { label: "Finitions", value: "Tirette croix, boucle et anneaux dorés, dragonne amovible (annonce)", status: "confirme" },
        { label: "Marquage", value: "Aucun (annonce)", status: "confirme" },
        { label: "Prix unitaire", value: "80 € pour « 500 » sans unité : ambigu", status: "non_verifie" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "Quantité affichée : 500 ; annonce non datée.",
      competition: [
        {
          label: "GiFi : trousse de toilette noire à pompons 17 × 12 × 14 cm",
          url: GIFI_SMALL_GOODS,
          price_cents: 749,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Trousse noire plus petite, autre matière.",
        },
        {
          label: "GiFi : pochette simili L 21,5 × H 13 cm",
          url: GIFI_SMALL_GOODS,
          price_cents: 399,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Pochette plus petite.",
        },
      ],
      analysis: {
        potential: "Nul à 8 € pièce : GiFi vend des trousses et pochettes noires de 3,99 à 7,49 €.",
        demand: "Non mesurée.",
        positioning: "Le style « croix dorée » vise une niche (gothique, soirée) : un prix au-dessus de 10 € serait difficile.",
        seasonality: "Fêtes de fin d'année et soirées ; Halloween.",
        score: 1,
      },
      risks: [
        "Prix ambigu : si le vendeur confirme 80 € pour 500 pièces (0,16 € pièce), le produit mériterait une nouvelle étude, mais cette lecture paraît peu probable.",
        "Carton de 9 kg pour 10 pièces : port élevé (estimé 15 €).",
        "Vinyle sans doublure : risque de plis et d'odeur à réception ; demandez une photo.",
        HT_RISK,
      ],
      sources: [
        { label: "Destockplus : lot de 10 trousses vinyle noir (TCARAVACA)", url: VINYL_POUCH, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "GiFi : sacs et petite maroquinerie", url: GIFI_SMALL_GOODS, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : test au-dessus du plafond de 30 € et marge nulle à 8 € pièce.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
    {
      ref: "2026-12-09-housse-neoprene-heden-13",
      name: "Housse néoprène Heden pour ordinateur 13,3 pouces, bleu",
      category: "Accessoires informatiques (non électriques)",
      verdict: "deconseille",
      supplier_ref: "destockplus-pca-france",
      supplier_name: "PCA France, Noisy-le-Grand (93) (Destockplus)",
      supplier_url: HEDEN_SLEEVE,
      reference_image_url: null,
      reference_image_note: null,
      // Palier 50 à 200 pièces : 3,50 € ; 200 à 500 pièces : 2,95 €
      unit_price_min_cents: 295,
      unit_price_max_cents: 350,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 50,
      test_quantity: 50,
      inbound_shipping_cents: 1000,
      shipping_status: "estime",
      customs_duty_cents: 0,
      description:
        "Housse en néoprène de marque Heden, compartiment 32 × 24 × 2,3 cm pour ordinateur 13,3 pouces, coloris bleu. 3,50 € pièce de 50 à 200 pièces, 2,95 € de 200 à 500 ; 500 pièces disponibles. Test minimum ≈ 185 € avec un port estimé à 10 € : hors budget.",
      characteristics: [
        { label: "Marque", value: "Heden (annonce)", status: "confirme" },
        { label: "Matière", value: "Néoprène (annonce)", status: "confirme" },
        { label: "Compartiment", value: "32 × 24 × 2,3 cm (annonce)", status: "confirme" },
        { label: "Coloris", value: "Bleu « bulle » (annonce)", status: "confirme" },
        { label: "État", value: "Non indiqué", status: "non_verifie" },
      ],
      availability: "500 pièces affichées ; annonce non datée.",
      competition: [],
      analysis: {
        potential: "Non évaluable sous le plafond : 50 pièces minimum.",
        demand: "Non mesurée. Aucun prix concurrent relevé ce jour.",
        positioning: "Marque d'entrée de gamme ; à revoir seulement si le vendeur accepte 5 pièces.",
        seasonality: "Rentrée scolaire et universitaire.",
        score: 1,
      },
      risks: [
        "Minimum 50 pièces, soit ≈ 185 € avec le port estimé : hors budget de test.",
        "Un seul coloris (bleu) et une seule taille (13,3 pouces) : rotation lente probable.",
        HT_RISK,
      ],
      sources: [
        { label: "Destockplus : housse néoprène Heden 13,3 pouces (PCA France)", url: HEDEN_SLEEVE, kind: "fournisseur", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Produit déconseillé : minimum de commande de 50 pièces, hors budget.",
        manual_price_cents: null,
      },
      listing: {},
      notes: null,
    },
  ],
};
