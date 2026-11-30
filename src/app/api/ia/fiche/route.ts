import { NextResponse, type NextRequest } from "next/server";
import { EXTRACT_JSON_SCHEMA, EXTRACT_PROMPT, extractedSchema, parseModelJson } from "@/lib/ai/extract";
import { AI_UNAVAILABLE, getAi, jsonError, MODELS, quotaMessage, requireMember } from "@/lib/ai/server";

const MAX_BYTES = 4 * 1024 * 1024;

/** Lit une capture d'écran de fiche produit et renvoie ce qui y est écrit. */
export async function POST(request: NextRequest) {
  const denied = await requireMember(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof Blob)) return jsonError("Ajoutez une capture d'écran", 400);
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return jsonError("Format accepté : PNG, JPEG ou WebP", 400);
  if (file.size > MAX_BYTES) return jsonError("Capture trop lourde (4 Mo maximum)", 400);

  const ai = await getAi();
  if (!ai) return jsonError(AI_UNAVAILABLE, 503);

  const bytes = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const dataUrl = `data:${file.type};base64,${btoa(bin)}`;

  try {
    const raw = await ai.run(MODELS.vision, {
      messages: [
        { role: "system", content: EXTRACT_PROMPT },
        {
          role: "user",
          content: [
            { type: "text", text: "Voici la capture. Renvoie le JSON." },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
      response_format: { type: "json_schema", json_schema: EXTRACT_JSON_SCHEMA },
      max_tokens: 1200,
      temperature: 0,
    });
    const parsed = extractedSchema.safeParse(parseModelJson(raw));
    if (!parsed.success) return jsonError("L'IA n'a pas pu lire cette capture. Essayez une capture plus nette, centrée sur le produit et son prix.", 422);
    return NextResponse.json({ product: parsed.data, model: MODELS.vision });
  } catch (e) {
    return jsonError(quotaMessage(e), 502);
  }
}
