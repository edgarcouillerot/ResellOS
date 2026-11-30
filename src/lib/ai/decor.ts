/** Décors générés par IA : toujours vides, même lumière, même palette que le décor permanent. */
export type DecorStyle = "lin" | "bois" | "pierre" | "papier";

const BASE =
  "Empty minimalist product photography backdrop, photographed with a smartphone, soft natural window light from the upper left, realistic soft shadows, warm beige and off-white palette, clean tabletop surface in the lower half of the frame, plain wall in the upper half, shallow depth of field, no objects, no products, no text, no logo, no people, photorealistic";

export const DECOR_PROMPTS: Record<DecorStyle, string> = {
  lin: `${BASE}, natural off-white linen cloth draped on the table`,
  bois: `${BASE}, light oak wooden tabletop, subtle leaf shadow on the wall`,
  pierre: `${BASE}, beige travertine stone surface`,
  papier: `${BASE}, seamless cream paper sweep background`,
};

export const DECOR_LABELS: Record<DecorStyle, string> = {
  lin: "Lin naturel",
  bois: "Bois clair",
  pierre: "Pierre beige",
  papier: "Fond papier crème",
};
