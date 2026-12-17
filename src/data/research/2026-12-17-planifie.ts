import type { ResearchBatch } from "@/lib/data/types";

/**
 * Recherche produits planifiée du 17/12/2026 (tâche quotidienne, 6 h 30 heure de Paris).
 * Chaque chiffre vient d'une page publique lue ce jour-là ; tout ce qui n'a pas pu être lu
 * mot à mot est marqué « estimé » ou « non vérifié ».
 *
 * Nouveaux rayons : chaînes de cheville, étiquettes de bagage, cordons de lunettes.
 * Nouvelle source fournisseur lisible : les listes d'usines de fr.made-in-china.com
 * (prix en $US par fourchette, commande minimum, nom du fournisseur).
 */
const AT = "2026-12-17T05:50:00.000Z";

/** Taux Banque de France du 07/12/2026 : 1 € = 1,0865 $US (dernier taux lu). */
const USD_PAR_EUR = 1.0865;
/** Conversion d'un prix en cents de dollar vers des centimes d'euro, arrondie au centime. */
const usd = (usdCents: number) => Math.round(usdCents / USD_PAR_EUR);

/** Port entrant depuis la Chine, non affiché : même estimation que les lots précédents. */
const PORT = 1500;
/** Droit forfaitaire 3 € + frais de traitement 2 € par catégorie d'article et par colis. */
const DROIT_ET_FRAIS = 500;
/** Douane du colis : droit et frais + TVA à l'importation 20 % sur (marchandise + port), arrondie au centime. */
const douane = (unitCents: number, qty: number) => DROIT_ET_FRAIS + Math.round((unitCents * qty + PORT) * 0.2);

const IMPORT_RISK =
  "Colis hors UE : TVA à l'importation 20 % (non récupérable en franchise de TVA) + 3 € de droit et 2 € de frais par catégorie d'article et par colis, comptés dans la douane. Le régime exact d'un achat professionnel reste à confirmer à la commande.";

const PORT_RISK =
  "Port entrant non affiché sur la liste Made-in-China : estimé à 15 €. C'est lui qui fait l'essentiel du coût d'un petit test ; demandez le port réel avant de payer.";

const BIJOU_RISK =
  "Bijou fantaisie porté contre la peau : le règlement REACH limite la libération de nickel ainsi que le plomb et le cadmium. Demandez au fournisseur une déclaration ou un rapport d'essai sur ces métaux avant de vendre ; sans document, ne mentionnez aucune matière ni « sans nickel ».";

const USD_NOTE =
  "Prix affiché en $US sur Made-in-China, converti au taux Banque de France du 07/12/2026 (1 € = 1,0865 $US). Le prix le plus haut de la fourchette est retenu pour une petite quantité.";

const LIST_NOTE =
  "La liste Made-in-China ne donne pas de lien par offre dans la version lue : retrouvez l'offre par son titre et son fournisseur sur la page.";

const MIC_CHEVILLE = "https://fr.made-in-china.com/factory/anklet-accessory.html";
const MIC_BAGAGE = "https://fr.made-in-china.com/factory/baggage-tags.html";
const MIC_LUNETTES = "https://fr.made-in-china.com/factory/glasses-chain.html";
const BDF_TAUX = "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-de-change-parites-quotidiennes-2026-12-07";
const HDO_ACIER = "https://www.histoiredor.com/fr_FR/c/bracelets/par-type/chaines-de-cheville/facette/acier/";
const HDO_PAS_CHER = "https://www.histoiredor.com/fr/idees-cadeaux/selection/chaines-de-cheville/(prix)/pas-cher";
const TLP_ETIQUETTES = "https://www.touslesprix.com/achat,etiquettes-valise.html";
const CARREFOUR_ETIQUETTES =
  "https://www.carrefour.fr/p/etiquette-de-bagage-silicone-cyslmuk-5-pieces-10-5-x-6-5-cm-motif-geometrique-couleur-9010050400898";
const GL_ETIQUETTES =
  "https://www.galerieslafayette.com/p/american+tourist+ta-lot+de+2+etiquettes+a+bagages-american+tourister/2013259402534/103";
const DSP_CORDONS = "https://www.destockplus.com/acheter/c-407108-lot-de-60-cordons-couleurs-pour.html";
const DSP_POCHETTES = "https://www.destockplus.com/acheter/c-407379-lot-100-pochettes-tissus-pour-lunettes.html";
const KAUFLAND_CORDON = "https://www.kaufland.fr/product/525320851/";
const ND_CHAINE = "https://www.natureetdecouvertes.com/bijoux/accessoires/bijoux-de-tete/chaine-de-lunettes-ibiza-92824880";
const ACCIO_ETIQUETTES = "https://fr.accio.com/plp/%C3%A9tiquette-%C3%A0-bagage";
const AUCHAN_ETIQUETTE =
  "https://www.auchan.fr/yello-koko-etiquette-de-voyage-yello-koko-etiquette-baggage-taggy-paris-bleu/pr-55e03d1b-0c70-4d49-b15e-a6d41a4f8683";
const ALIBABA_BALISE = "https://french.alibaba.com/f/balise.html";

export const BATCH_2026_12_17: ResearchBatch = {
  run: {
    ref: "2026-12-17-planifie",
    title: "Recherche planifiée : chaînes de cheville, étiquettes de bagage, cordons de lunettes",
    trigger: "planifie",
    status: "partiel",
    started_at: "2026-12-17T05:32:00.000Z",
    finished_at: "2026-12-17T06:20:00.000Z",
    scope:
      "Articles neufs, petits, légers et peu fragiles, revendables entre 8 et 25 € sur Vinted, achetables en test pour moins de 30 € au total (port, TVA et douane compris). Nouveaux rayons : chaînes de cheville, étiquettes de bagage et cordons de lunettes. Nouvelle source fournisseur : les listes d'usines de fr.made-in-china.com (prix en $US, commande minimum). Pistes étudiées : chaîne de cheville double rang à pendentif éléphant (Right Grand Jewelry, minimum 6), chaîne de cheville bohème étoile de mer et tortue (Yiwu Qiqi Jewelry, minimum 12), étiquette de bagage en PVC souple (Zhongshan Keychain Gifts, minimum 1), lot de 60 cordons de lunettes (TROC118, Destockplus, France). Écartés sans fiche : chaînes de lunettes acrylique (Danyang Xinjingjie, 0,89 $US, minimum 10 : ≈ 32,80 € de test, au-dessus du plafond), chaîne de lunettes acrylique 76 cm (Taixing S&H, 1,50 $US, minimum 10), chaîne de cheville argentée Skylark (0,99 $US, minimum 12 : ≈ 36,25 € de test), étiquettes de bagage en cuir PU Zhongshan Echo Crafts (minimum 50), lot de 100 pochettes à lunettes TROC118 (40 € HT + 6 € de port), badges émaillés (commandes personnalisées, minimum 100 en général).",
    summary:
      "4 produits étudiés, 2 à tester, 2 déconseillés. Meilleur candidat : la chaîne de cheville double rang à pendentif éléphant de Right Grand Jewelry, 1,00 $US pièce (minimum 6), soit 29,62 € pour un test de 6 avec port estimé, TVA et douane, ≈ 4,94 € de revient, à revendre vers 9 €. Piste faible : la chaîne de cheville bohème de Yiwu Qiqi, 0,39 $US (minimum 12), 28,18 € pour 12, ≈ 2,35 € de revient, à revendre vers 6 €, mais article d'été à commander plutôt en mars. Déconseillés : l'étiquette de bagage PVC (≈ 2,96 € de revient alors que des étiquettes PVC se vendent 2,55 € à 2,99 € sur AliExpress, prix lus via Touslesprix) et le lot de 60 cordons de lunettes (25 € HT + 5 € de port, ≈ 35 € TTC, au-dessus du plafond, pour un article vendu 2,99 € neuf). Les deux bijoux exigent une preuve de conformité nickel, plomb et cadmium avant la vente.",
    sources_checked: [
      { url: MIC_CHEVILLE, label: "Made-in-China : usines de bracelets de cheville (prix en $US, minimum, fournisseur)", result: "partiel", note: "Page lue sur 100 000 caractères sur 113 667 ; fournisseurs suivants non lus. Pas de note ni d'ancienneté des fournisseurs dans la version lue." },
      { url: MIC_BAGAGE, label: "Made-in-China : usines d'étiquettes de bagage", result: "partiel", note: "Page lue sur 100 000 caractères sur 120 000." },
      { url: MIC_LUNETTES, label: "Made-in-China : usines de chaînes de lunettes", result: "partiel", note: "Page lue sur 100 000 caractères sur 118 839." },
      { url: BDF_TAUX, label: "Banque de France : taux de change du 07/12/2026 (1 € = 1,0865 $US)", result: "lu" },
      { url: HDO_ACIER, label: "Histoire d'Or : chaînes de cheville en acier (15 € à 27 €)", result: "lu" },
      { url: HDO_PAS_CHER, label: "Histoire d'Or : chaînes de cheville « pas cher » (argent, 32 € et plus)", result: "lu" },
      { url: TLP_ETIQUETTES, label: "Touslesprix : étiquettes de valise, page 1 sur 3 (AliExpress, Monoprix, Fnac, 2echoix)", result: "lu" },
      { url: CARREFOUR_ETIQUETTES, label: "Carrefour : 5 étiquettes de bagage PVC 10,5 × 6,5 cm (Pro-Compu)", result: "lu" },
      { url: GL_ETIQUETTES, label: "Galeries Lafayette : lot de 2 étiquettes à bagages American Tourister", result: "lu" },
      { url: DSP_CORDONS, label: "Destockplus : lot de 60 cordons couleurs pour lunettes (TROC118)", result: "lu", note: "Destockplus de nouveau lisible ce jour-là." },
      { url: DSP_POCHETTES, label: "Destockplus : lot de 100 pochettes tissu pour lunettes (TROC118)", result: "lu" },
      { url: KAUFLAND_CORDON, label: "Kaufland : cordon pour lunettes en tissu, ≈ 70 cm (Optik-Dietrich)", result: "lu" },
      { url: ND_CHAINE, label: "Nature & Découvertes : chaîne de lunettes Ibiza", result: "partiel", note: "Plus en stock, aucun prix affiché." },
      { url: ACCIO_ETIQUETTES, label: "Accio : étiquettes à bagage", result: "bloque", note: "Erreur du site." },
      { url: AUCHAN_ETIQUETTE, label: "Auchan : étiquette de bagage Yello Koko", result: "bloque", note: "Erreur du site." },
      { url: ALIBABA_BALISE, label: "Alibaba : liste « balise »", result: "partiel", note: "Aucune étiquette de bagage : balises Bluetooth et de signalisation." },
      { url: "https://www.amazon.fr/", label: "Amazon, AliExpress, Temu, SHEIN, Cdiscount, Action, Mango Outlet, Decathlon", result: "bloque", note: "Non consultés : interdits par robots.txt ou refusés lors des recherches précédentes (règle du projet). Les prix AliExpress cités viennent du comparateur Touslesprix." },
    ],
    limitations: [
      "Aucune page Vinted n'a été consultée : aucun prix Vinted n'est utilisé. Les prix de revente sont des estimations fondées sur Histoire d'Or, Touslesprix, Carrefour, Galeries Lafayette et Kaufland ; aucun n'est le même produit.",
      "Le port depuis la Chine n'est pas affiché : il est estimé à 15 € par colis (confiance faible). La douane comprend 3 € de droit + 2 € de frais par colis et la TVA à l'importation de 20 % sur la marchandise et le port.",
      "Les prix Made-in-China sont en $US et par fourchette, sans le détail des paliers dans la version lue : le haut de la fourchette est retenu. Conversion au taux Banque de France du 07/12/2026, le dernier lu ; le taux du jour peut différer de quelques centimes.",
      "Les listes Made-in-China lues ne donnent ni note, ni ancienneté, ni délai des fournisseurs, et ont été tronquées vers 100 000 caractères.",
      "Aucune preuve de conformité (nickel, plomb, cadmium) n'est disponible pour les bijoux : elle est à demander avant toute vente.",
      "Au 17/12/2026, aucune des PR de recherche #6 à #21 n'est fusionnée : ce lot part de main, qui ne contient que le lot du 30/11. Un conflit est attendu dans src/data/research/index.ts.",
    ],
  },
  suppliers: [
    {
      ref: "mic-right-grand-jewelry",
      name: "Right Grand Jewelry (Made-in-China)",
      website: "https://fr.made-in-china.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 6,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Fournisseur de bijoux en acier et plaqués. Minimum 6 pièces sur ses chaînes de cheville. Note, ancienneté, port et délai non affichés dans la liste lue.",
    },
    {
      ref: "mic-yiwu-qiqi-jewelry",
      name: "Yiwu Qiqi Jewelry Co., Ltd. (Made-in-China)",
      website: "https://fr.made-in-china.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 12,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Bijoux de plage (coquillages, perles). Minimum 12 pièces. Note, ancienneté, port et délai non affichés dans la liste lue.",
    },
    {
      ref: "mic-zhongshan-keychain",
      name: "Zhongshan Keychain Gifts & Crafts Co., Ltd. (Made-in-China)",
      website: "https://fr.made-in-china.com",
      country: "Chine",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 1,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Objets promotionnels en PVC. Minimum 1 pièce sur l'étiquette de bagage. Note, port et délai non affichés.",
    },
    {
      ref: "destockplus-troc118",
      name: "TROC118 (Destockplus)",
      website: "https://www.destockplus.com",
      country: "France",
      delivery_days_min: null,
      delivery_days_max: null,
      min_order_qty: 60,
      ships_to_customer: false,
      return_policy: null,
      integration: "aucune",
      reliability: null,
      notes: "Puilboreau (17). Note vendeur 4,1/5, inscrit depuis le 19/05/2007. Prix affichés HT ; PayPal possible.",
    },
  ],
  items: [
    {
      ref: "2026-12-17-chaine-cheville-elephant-right-grand",
      name: "Chaîne de cheville double rang à pendentif éléphant",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "mic-right-grand-jewelry",
      supplier_name: "Right Grand Jewelry (Made-in-China, Chine)",
      supplier_url: MIC_CHEVILLE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,75 à 1,00 $US pièce, minimum 6
      unit_price_min_cents: usd(75),
      unit_price_max_cents: usd(100),
      price_status: "consulte",
      price_observed_at: AT,
      moq: 6,
      test_quantity: 6,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(usd(100), 6),
      description:
        "Offre « Bracelet de cheville en plaqué PVD, double couche, pendentif éléphant… » : 0,75 à 1,00 $US pièce, minimum 6. Test proposé : 6 chaînes à 0,92 € + port estimé 15 € + douane 9,10 € (dont TVA 4,10 €) = 29,62 €. Revient ≈ 4,94 € pièce.",
      characteristics: [
        { label: "Prix", value: "0,75 à 1,00 $US pièce (liste Made-in-China)", status: "confirme" },
        { label: "Commande minimum", value: "6 pièces (liste Made-in-China)", status: "confirme" },
        { label: "Finition", value: "« Plaqué PVD » selon le titre ; métal de base non indiqué", status: "non_verifie" },
        { label: "Forme", value: "Double rang, pendentif éléphant (titre de l'offre)", status: "non_verifie" },
        { label: "Longueur et fermoir", value: "Non indiqués", status: "non_verifie" },
        { label: "Teneur en nickel, plomb, cadmium", value: "Aucune information", status: "non_verifie" },
      ],
      availability: "Stock et ventes non affichés sur la liste.",
      competition: [
        {
          label: "Histoire d'Or : chaîne de cheville Cindie, acier jaune",
          url: HDO_ACIER,
          price_cents: 1500,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Bijouterie de marque, acier : repère haut. Autres modèles acier à 19 € et 27 €.",
        },
        {
          label: "Histoire d'Or : chaîne de cheville Millia, argent blanc",
          url: HDO_PAS_CHER,
          price_cents: 3200,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Argent massif, sans rapport de prix avec un bijou plaqué.",
        },
      ],
      analysis: {
        potential:
          "Moyen. Revient ≈ 4,94 € pour 6. Vendues vers 9 € pièce, le test rapporterait ≈ 54 € pour 29,62 € (estimation, demande Vinted non mesurée). La marge dépend de l'aspect sur photo et de la preuve de conformité.",
        demand: "Non mesurée : aucune donnée Vinted. Bijou d'été, mais aussi idée de petit cadeau.",
        positioning: "Chaîne de cheville fantaisie neuve vers 9 €, bien sous les modèles en acier de bijouterie (15 € et plus).",
        seasonality: "Pic au printemps et en été ; demande plus faible en hiver.",
        score: 2,
      },
      risks: [
        BIJOU_RISK,
        "Métal de base non indiqué : un plaqué sur alliage peut ternir vite et provoquer des retours.",
        "Délai de livraison Chine non affiché ; commande hors saison.",
        PORT_RISK,
        IMPORT_RISK,
      ],
      sources: [
        { label: "Made-in-China : bracelets de cheville, offre Right Grand Jewelry 0,75 à 1,00 $US, minimum 6", url: MIC_CHEVILLE, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Banque de France : 1 € = 1,0865 $US le 07/12/2026", url: BDF_TAUX, kind: "autre", observed_at: AT, status: "lu" },
        { label: "Histoire d'Or : chaînes de cheville acier 15 € à 27 €", url: HDO_ACIER, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 9 €, ou 2 pour 16 € : nettement sous les chaînes de cheville en acier de bijouterie, au niveau d'un petit cadeau.",
        manual_price_cents: null,
      },
      listing: {
        title: "Chaîne de cheville double rang, pendentif éléphant, neuve",
        description:
          "Chaîne de cheville double rang avec petit pendentif éléphant, neuve.\n\nArticle neuf, vendu par un professionnel.\n\nColoris : [à préciser selon l'article reçu]\nLongueur : [à mesurer à réception]\nFermoir : [à préciser selon l'article reçu]\n\nJolie idée cadeau. Possibilité de lot. Envoi rapide.",
        features: ["Chaîne de cheville", "Double rang", "Pendentif éléphant", "Neuve"],
        keywords: ["chaîne de cheville", "bracelet de cheville", "bijou cheville", "éléphant", "bijou fantaisie"],
        dimensions: null,
        included: ["1 chaîne de cheville"],
      },
      notes: `Demander au vendeur : photos réelles, coloris, métal de base, longueur, port et délai pour 6 pièces vers la France, et une déclaration REACH (nickel, plomb, cadmium). ${USD_NOTE} ${LIST_NOTE}`,
    },
    {
      ref: "2026-12-17-chaine-cheville-boheme-qiqi",
      name: "Chaîne de cheville bohème, étoile de mer et tortue",
      category: "Bijoux fantaisie",
      verdict: "a_tester",
      supplier_ref: "mic-yiwu-qiqi-jewelry",
      supplier_name: "Yiwu Qiqi Jewelry Co., Ltd. (Made-in-China, Chine)",
      supplier_url: MIC_CHEVILLE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,24 à 0,39 $US pièce, minimum 12
      unit_price_min_cents: usd(24),
      unit_price_max_cents: usd(39),
      price_status: "consulte",
      price_observed_at: AT,
      moq: 12,
      test_quantity: 12,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(usd(39), 12),
      description:
        "Offre « Bracelet de plage bohème coloré avec étoile de mer turquoise et tortue » : 0,24 à 0,39 $US pièce, minimum 12. Test proposé : 12 chaînes à 0,36 € + port estimé 15 € + douane 8,86 € (dont TVA 3,86 €) = 28,18 €. Revient ≈ 2,35 € pièce.",
      characteristics: [
        { label: "Prix", value: "0,24 à 0,39 $US pièce (liste Made-in-China)", status: "confirme" },
        { label: "Commande minimum", value: "12 pièces (liste Made-in-China)", status: "confirme" },
        { label: "Motifs", value: "Étoile de mer couleur turquoise et tortue (titre de l'offre)", status: "non_verifie" },
        { label: "Matière", value: "Non indiquée", status: "non_verifie" },
        { label: "Longueur et fermoir", value: "Non indiqués", status: "non_verifie" },
        { label: "Teneur en nickel, plomb, cadmium", value: "Aucune information", status: "non_verifie" },
      ],
      availability: "Stock et ventes non affichés sur la liste.",
      competition: [
        {
          label: "Histoire d'Or : chaîne de cheville Cindie, acier jaune",
          url: HDO_ACIER,
          price_cents: 1500,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Style et matière différents : seul repère de prix lu pour une chaîne de cheville neuve.",
        },
      ],
      analysis: {
        potential:
          "Faible à moyen. Revient ≈ 2,35 € pour 12. Vendues vers 6 € pièce ou 2 pour 10 €, le test rapporterait ≈ 60 € pour 28,18 € (estimation), mais seulement en saison.",
        demand: "Non mesurée : aucune donnée Vinted. Bijou de plage, demande concentrée d'avril à août.",
        positioning: "Petit bijou de plage neuf vers 6 €, à vendre en lot ou en complément d'autres accessoires d'été.",
        seasonality: "Été. Commander en mars pour vendre d'avril à août ; en décembre, le stock dormirait quatre mois.",
        score: 1,
      },
      risks: [
        BIJOU_RISK,
        "Article d'été : commandé maintenant, il immobilise une part du budget de 100 € jusqu'au printemps.",
        "Bijou très bon marché : qualité visible sur photo incertaine, demandez des photos réelles.",
        PORT_RISK,
        IMPORT_RISK,
      ],
      sources: [
        { label: "Made-in-China : bracelets de cheville, offre Yiwu Qiqi 0,24 à 0,39 $US, minimum 12", url: MIC_CHEVILLE, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Banque de France : 1 € = 1,0865 $US le 07/12/2026", url: BDF_TAUX, kind: "autre", observed_at: AT, status: "lu" },
        { label: "Histoire d'Or : chaînes de cheville acier 15 € à 27 €", url: HDO_ACIER, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {
        recommended_tier: "competitif",
        rationale: "Vendre vers 6 €, ou 2 pour 10 € : prix d'impulsion pour un bijou de plage.",
        manual_price_cents: null,
      },
      listing: {
        title: "Chaîne de cheville bohème étoile de mer et tortue, neuve",
        description:
          "Chaîne de cheville style bohème avec breloques étoile de mer et tortue, neuve.\n\nArticle neuf, vendu par un professionnel.\n\nColoris : [à préciser selon l'article reçu]\nLongueur : [à mesurer à réception]\nFermoir : [à préciser selon l'article reçu]\n\nParfaite pour la plage et l'été. Possibilité de lot. Envoi rapide.",
        features: ["Chaîne de cheville", "Style bohème", "Étoile de mer et tortue", "Neuve"],
        keywords: ["chaîne de cheville", "bracelet de cheville", "bijou plage", "bohème", "étoile de mer"],
        dimensions: null,
        included: ["1 chaîne de cheville"],
      },
      notes: `Piste à ressortir en mars. Demander au vendeur : photos réelles, matière, longueur, port et délai pour 12 pièces vers la France, et une déclaration REACH (nickel, plomb, cadmium). ${USD_NOTE} ${LIST_NOTE}`,
    },
    {
      ref: "2026-12-17-etiquette-bagage-pvc-zhongshan",
      name: "Étiquette de bagage en PVC souple",
      category: "Accessoires de voyage",
      verdict: "deconseille",
      supplier_ref: "mic-zhongshan-keychain",
      supplier_name: "Zhongshan Keychain Gifts & Crafts Co., Ltd. (Made-in-China, Chine)",
      supplier_url: MIC_BAGAGE,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 0,25 à 0,60 $US pièce, minimum 1
      unit_price_min_cents: usd(25),
      unit_price_max_cents: usd(60),
      price_status: "consulte",
      price_observed_at: AT,
      moq: 1,
      test_quantity: 10,
      inbound_shipping_cents: PORT,
      shipping_status: "estime",
      customs_duty_cents: douane(usd(60), 10),
      description:
        "Offre « Étiquettes à bagages durables et imperméables en PVC souple pour les voyages et l'identification des bagages » : 0,25 à 0,60 $US pièce, minimum 1. Test de 10 : 5,50 € + port estimé 15 € + douane 9,10 € = 29,60 €, soit ≈ 2,96 € pièce, alors que des étiquettes PVC se vendent 2,55 € à 2,99 € pièce sur AliExpress et un lot de 5 étiquettes silicone 1,99 € chez 2echoix (prix lus via Touslesprix).",
      characteristics: [
        { label: "Prix", value: "0,25 à 0,60 $US pièce (liste Made-in-China)", status: "confirme" },
        { label: "Commande minimum", value: "1 pièce (liste Made-in-China)", status: "confirme" },
        { label: "Matière", value: "PVC souple selon le titre de l'offre", status: "non_verifie" },
        { label: "Motif", value: "Non indiqué ; offre d'objets promotionnels, peut-être personnalisés seulement", status: "non_verifie" },
      ],
      availability: "Stock et ventes non affichés sur la liste.",
      competition: [
        {
          label: "AliExpress (via Touslesprix) : étiquette en PVC style mode",
          url: TLP_ETIQUETTES,
          price_cents: 299,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Autre offre PVC motif avion à 2,55 €.",
        },
        {
          label: "2echoix (via Touslesprix) : 5 étiquettes silicone EverNeeds",
          url: TLP_ETIQUETTES,
          price_cents: 199,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Lot de 5 sous notre coût d'une seule étiquette.",
        },
        {
          label: "Carrefour : 5 étiquettes de bagage PVC 10,5 × 6,5 cm (Pro-Compu)",
          url: CARREFOUR_ETIQUETTES,
          price_cents: 1579,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
        },
        {
          label: "Galeries Lafayette : lot de 2 étiquettes American Tourister, polyuréthane",
          url: GL_ETIQUETTES,
          price_cents: 1000,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Marque : repère haut.",
        },
      ],
      analysis: {
        potential: "Faible : ≈ 2,96 € de revient pour un article proposé neuf entre 0,40 € et 3 € pièce en ligne. Revendre au-dessus de 5 € paraît peu crédible.",
        demand: "Non mesurée. Achat lié aux voyages.",
        positioning: "Sans objet.",
        seasonality: "Vacances d'été et de fin d'année.",
        score: 1,
      },
      risks: [
        "Concurrence en ligne au niveau de notre coût de revient, voire en dessous.",
        "Offre d'objets promotionnels : le prix affiché peut supposer un motif personnalisé et des frais de moule non affichés.",
        PORT_RISK,
      ],
      sources: [
        { label: "Made-in-China : étiquettes de bagage, offre Zhongshan Keychain 0,25 à 0,60 $US, minimum 1", url: MIC_BAGAGE, kind: "fournisseur", observed_at: AT, status: "partiel" },
        { label: "Touslesprix : étiquettes de valise AliExpress 0,35 € à 7,09 €, 2echoix 1,99 € les 5", url: TLP_ETIQUETTES, kind: "concurrence", observed_at: AT, status: "lu" },
        { label: "Carrefour : 5 étiquettes PVC 15,79 €", url: CARREFOUR_ETIQUETTES, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : le port et la douane d'un petit colis portent le coût au niveau des prix de vente en ligne.",
    },
    {
      ref: "2026-12-17-lot-60-cordons-lunettes-troc118",
      name: "Lot de 60 cordons couleurs pour lunettes, 62 cm",
      category: "Accessoires",
      verdict: "deconseille",
      supplier_ref: "destockplus-troc118",
      supplier_name: "TROC118 (Destockplus, Puilboreau)",
      supplier_url: DSP_CORDONS,
      reference_image_url: null,
      reference_image_note: null,
      // Affiché : 25 € HT le lot de 60 ; TTC non affiché, TVA 20 % supposée
      unit_price_min_cents: 42,
      unit_price_max_cents: 50,
      price_status: "consulte",
      price_observed_at: AT,
      moq: 60,
      test_quantity: 60,
      inbound_shipping_cents: 500,
      shipping_status: "consulte",
      customs_duty_cents: 0,
      description:
        "Annonce « Lot de 60 Cordons couleurs pour lunettes » : 25 € HT le lot (5 liasses de 12), livraison 5 €. Avec la TVA de 20 % (non affichée, supposée), le lot revient à ≈ 35 €, au-dessus du plafond de 30 €. Un cordon en tissu neuf se vend 2,99 € chez Kaufland : la revente à l'unité laisse peu de marge malgré ≈ 0,58 € de revient.",
      characteristics: [
        { label: "Prix", value: "25 € HT le lot de 60 (Destockplus)", status: "confirme" },
        { label: "Livraison", value: "5 € (Destockplus)", status: "confirme" },
        { label: "Longueur", value: "62 cm par cordon (annonce)", status: "confirme" },
        { label: "Couleurs", value: "Assorties (annonce)", status: "confirme" },
        { label: "Matière", value: "Non indiquée", status: "non_verifie" },
        { label: "État", value: "Neuf non précisé", status: "non_verifie" },
      ],
      availability: "Quantité disponible non affichée.",
      competition: [
        {
          label: "Kaufland : cordon pour lunettes en tissu, ≈ 70 cm (Optik-Dietrich)",
          url: KAUFLAND_CORDON,
          price_cents: 299,
          condition: "neuf",
          observed_at: AT,
          comparable: false,
          note: "Cordon unique, vendeur opticien.",
        },
      ],
      analysis: {
        potential: "Faible : article vendu 2,99 € neuf en ligne ; même en lots de 3 vers 6 €, il faudrait écouler 60 pièces.",
        demand: "Non mesurée.",
        positioning: "Sans objet.",
        seasonality: "Aucune nette (été pour les lunettes de soleil).",
        score: 1,
      },
      risks: [
        "Achat minimal ≈ 35 € TTC port compris, au-dessus du plafond de test de 30 €.",
        "État neuf non précisé dans l'annonce : à confirmer avant tout achat.",
        "Article de faible valeur : la commission d'expédition et le temps de mise en ligne pèsent lourd par pièce.",
      ],
      sources: [
        { label: "Destockplus : lot de 60 cordons, 25 € HT + 5 € de port (TROC118)", url: DSP_CORDONS, kind: "fournisseur", observed_at: AT, status: "lu" },
        { label: "Kaufland : cordon pour lunettes 2,99 €", url: KAUFLAND_CORDON, kind: "concurrence", observed_at: AT, status: "lu" },
      ],
      pricing: {},
      listing: {},
      notes: "Écarté : au-dessus du plafond de test une fois la TVA comptée, pour un article vendu moins de 3 € neuf.",
    },
  ],
};
