const baseUrl = import.meta.env?.BASE_URL ?? "/";
const asset = (path) => `${baseUrl}${path.replace(/^\//, "")}?v=original-art-v2`;

export const fantasyBackground = asset("/ui/refresh/welcome.webp");

export const maleSwordsman = asset("/ui/refresh/male-swordsman.webp");
export const maleSpearman = asset("/ui/refresh/male-spearman.webp");
export const maleAssassin = asset("/ui/refresh/male-assassin.webp");
export const maleArcher = asset("/skins/male-archer.jpg");
export const femaleSwordsman = asset("/ui/refresh/female-swordsman.webp");
export const femaleSpearman = asset("/ui/refresh/female-spearman.webp");
export const femaleAssassin = asset("/ui/refresh/female-assassin.webp");
export const femaleArcher = asset("/skins/female-archer.avif");

export const worldMapArt = asset("/ui/world-map-reference-v2.webp");
export const locationMapArt = asset("/ui/location-map-reference-v2.webp");
export const swampLocationArt = asset("/ui/swamp-location.webp");
export const uiCrest = asset("/ui/crest.webp");
export const creationCrest = uiCrest;
