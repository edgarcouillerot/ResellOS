import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Liaison Workers AI (déclarée dans wrangler.jsonc). Typée a minima : on n'utilise que run(). */
export interface AiBinding {
  run(model: string, input: Record<string, unknown>): Promise<unknown>;
}

export const MODELS = {
  vision: "@cf/meta/llama-4-scout-17b-16e-instruct",
  image: "@cf/black-forest-labs/flux-1-schnell",
} as const;

export async function getAi(): Promise<AiBinding | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return ((env as unknown as { AI?: AiBinding }).AI ?? null) || null;
  } catch {
    return null;
  }
}

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/** Seuls les associés actifs peuvent consommer le quota d'IA. */
export async function requireMember(request: NextRequest): Promise<NextResponse | null> {
  if (process.env.NEXT_PUBLIC_DATA_BACKEND === "memoire") {
    return request.cookies.get("resellos-memoire-session")?.value ? null : jsonError("Connexion requise", 401);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return jsonError("Supabase non configuré", 500);
  const supabase = createServerClient(url, key, {
    cookies: { getAll: () => request.cookies.getAll(), setAll: () => {} },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user) return jsonError("Connexion requise", 401);
  const member = await supabase.rpc("is_member");
  if (member.error || member.data !== true) return jsonError("Accès réservé aux associés actifs", 403);
  return null;
}

export const AI_UNAVAILABLE =
  "L'IA n'est disponible que sur la version en ligne (Cloudflare). Vérifiez que Workers AI est actif sur le compte.";

export function quotaMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/neuron|quota|limit|429|exceeded/i.test(msg)) {
    return "Quota gratuit de l'IA atteint pour aujourd'hui (remis à zéro à 1 h du matin, heure de Paris). Réessayez demain.";
  }
  return `L'IA n'a pas pu répondre : ${msg.slice(0, 200)}`;
}
