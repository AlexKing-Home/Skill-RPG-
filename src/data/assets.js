const baseUrl = import.meta.env?.BASE_URL ?? "/";
// Resolve against the document, not the bundled CSS directory. Android serves the
// application inside /assets/www/ and the production preview can be nested too.
export function asset(path) {
  const relative = `${baseUrl}${path.replace(/^\//, "")}?v=original-art-v2`;
  return typeof document === "undefined" ? relative : new URL(relative, document.baseURI).href;
}

export const fantasyBackground = asset("/ui/refresh/welcome.webp");

export const maleSwordsman = asset("/ui/refresh/male-swordsman.webp");
export const maleSpearman = asset("/ui/refresh/male-spearman.webp");
export const maleAssassin = asset("/ui/refresh/male-assassin.webp");
export const maleArcher = asset("/skins/male-archer.jpg");
export const femaleSwordsman = asset("/ui/refresh/female-swordsman.webp");
export const femaleSpearman = asset("/ui/refresh/female-spearman.webp");
export const femaleAssassin = asset("/ui/refresh/female-assassin.webp");
export const femaleArcher = asset("/skins/female-archer.avif");

export const locationMapArt = asset("/ui/location-map-reference-v2.webp");
export const uiCrest = asset("/ui/crest.webp");
export const creationCrest = uiCrest;

export const maleKatana = asset("/ui/refresh/male-katana.webp");
export const maleRapier = asset("/ui/refresh/male-rapier.webp");
export const femaleKatana = asset("/ui/refresh/female-katana.webp");
export const femaleRapier = asset("/ui/refresh/female-rapier.webp");
