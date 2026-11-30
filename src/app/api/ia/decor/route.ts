import { NextResponse, type NextRequest } from "next/server";
import { AI_UNAVAILABLE, getAi, jsonError, MODELS, quotaMessage, requireMember } from "@/lib/ai/server";
import { DECOR_PROMPTS, type DecorStyle } from "@/lib/ai/decor";

/**
 * Génère un décor vide (aucun objet) : le produit réel est posé dessus ensuite, dans le navigateur.
 * Le modèle ne voit jamais la photo du produit, il ne peut donc pas l'altérer.
 */
export async function POST(request: NextRequest) {
  const denied = await requireMember(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { style?: DecorStyle; seed?: number } | null;
  const style = body?.style && body.style in DECOR_PROMPTS ? body.style : "lin";

  const ai = await getAi();
  if (!ai) return jsonError(AI_UNAVAILABLE, 503);
  try {
    const out = (await ai.run(MODELS.image, {
      prompt: DECOR_PROMPTS[style],
      steps: 6,
      seed: Number.isInteger(body?.seed) ? body?.seed : undefined,
    })) as { image?: string };
    if (!out?.image) return jsonError("Aucune image reçue de l'IA", 502);
    return NextResponse.json({ image: `data:image/jpeg;base64,${out.image}`, model: MODELS.image });
  } catch (e) {
    return jsonError(quotaMessage(e), 502);
  }
}
