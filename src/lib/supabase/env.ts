export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** « memoire » : données locales fictives pour les tests automatisés uniquement. */
export const DATA_BACKEND: "supabase" | "memoire" =
  process.env.NEXT_PUBLIC_DATA_BACKEND === "memoire" ? "memoire" : "supabase";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
