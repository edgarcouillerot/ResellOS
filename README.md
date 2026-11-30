# ResellOS

Espace de travail privé pour deux associés en achat-revente (micro-entreprise + Vinted Pro).
Application web installable (PWA) sur Mac et iPhone, en français, thèmes clair et sombre.

## État : phase 1 (fondations)

- Comptes (2 associés maximum), rôles, journal d'activité, synchronisation en temps réel.
- Catalogue produits, fournisseurs, offres fournisseurs (saisie manuelle uniquement).
- Moteur de rentabilité : CA → marge brute → bénéfice net, en centimes entiers.
- Simulateur de prix, suggestions de prix, dépenses et répartition entre associés.
- Tableau de bord, palette de commandes (⌘K), paramètres.

Aucune donnée n'est récupérée automatiquement sur une plateforme. Aucune intégration n'est simulée.

## Pile

Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Supabase (Postgres + RLS, Auth, Realtime), TanStack Query, zod.

## Mise en route

1. Créer un projet Supabase (offre gratuite).
2. Appliquer la migration `supabase/migrations/20261130000000_fondations.sql` (SQL Editor ou `supabase db push`).
3. Dans Authentication → Providers → Email : désactiver les inscriptions publiques.
4. Créer les deux comptes dans Authentication → Users. Le premier créé devient administrateur.
5. Copier `.env.example` vers `.env.local` et renseigner :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. `pnpm install` puis `pnpm dev`.

## Mise en ligne (Cloudflare Workers, gratuit)

Le dépôt contient `wrangler.jsonc` et `open-next.config.ts`. Dans Cloudflare : Workers & Pages → Create → Import a repository → ResellOS, puis :

- Build command : `pnpm exec opennextjs-cloudflare build`
- Deploy command : `pnpm exec opennextjs-cloudflare deploy`
- Variables de build : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Depuis un terminal : `pnpm run deploy` (après `pnpm exec wrangler login`).

Cache Components de Next.js est désactivé : le runtime Workers bloque les requêtes avec cette option.

## Tests

| Commande | Contenu |
| --- | --- |
| `pnpm test` | Tests unitaires (argent, moteur de prix, schémas) |
| `pnpm test:db` | Politiques RLS et déclencheurs sur un Postgres 16 local |
| `pnpm test:e2e` | Parcours Playwright (ordinateur + iPhone émulé), données en mémoire |
| `pnpm lint` / `pnpm typecheck` | Qualité du code |

Le mode `NEXT_PUBLIC_DATA_BACKEND=memoire` sert uniquement aux tests : il affiche un bandeau « Mode test » et n'utilise aucune donnée réelle.
