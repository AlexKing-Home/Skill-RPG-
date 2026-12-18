import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const publicRoot = new URL("../public/", import.meta.url);

const skinIds = ["male", "female"].flatMap((gender) =>
  ["swordsman", "spearman", "assassin", "katana", "rapier"].map((kind) => `${gender}-${kind}`),
);
const categories = ["all", "weapon", "armor", "consumable", "material", "valuable"];

// Single inventory of shipped art. The legacy archer portraits and generic
// location fallback intentionally remain: old saves can still need them.
export const artworkPaths = [
  "skins/female-archer.avif",
  "skins/male-archer.jpg",
  "ui/crest.webp",
  "ui/creation/female-reference.webp",
  "ui/creation/male-reference.webp",
  "ui/creation/selected-reference.webp",
  "ui/floor-one-map.webp",
  "ui/location-map-reference-v2.webp",
  ...[
    "welcome",
    "welcome-reference",
    "navigation",
    "reference-nav-frame",
    "reference-hud-frame",
    "hud-coin",
    "hud-health",
    "hud-mastery",
    "hud-stamina",
    "city",
    "dungeon",
    "forest",
    "meadow",
    "ruins",
    "settlement",
    "swamp",
    "swamp-deep",
    "swamp-roots",
    "rest-camp",
    "wild-boar",
    "battle-up",
    "battle-down",
    "battle-left",
    "battle-right",
    "battle-scene-left",
    "battle-scene-right",
    "weapons",
    "equipment",
    "healing-potion",
    ...skinIds,
    ...skinIds.map((id) => `portrait-${id}`),
    ...categories.map((id) => `category-${id}`),
  ].map((id) => `ui/refresh/${id}.webp`),
].sort();

export function validateWebp(image, path = "art") {
  const declaredSize = image.length >= 8 ? image.readUInt32LE(4) + 8 : 0;
  if (
    image.length < 12 ||
    image.subarray(0, 4).toString("ascii") !== "RIFF" ||
    image.subarray(8, 12).toString("ascii") !== "WEBP" ||
    declaredSize !== image.length
  ) {
    throw new Error(`Invalid or truncated WebP: ${path}`);
  }
}

async function listImages(root, prefix = "") {
  const entries = await readdir(root, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const path = prefix + entry.name;
    if (entry.isDirectory()) {
      result.push(...(await listImages(new URL(entry.name + "/", root), path + "/")));
    } else if (/\.(?:webp|avif|jpe?g|png|svg|gif)$/i.test(entry.name)) {
      result.push(path);
    }
  }
  return result;
}

export async function validateArtwork() {
  const expected = new Set(artworkPaths);
  if (expected.size !== artworkPaths.length) throw new Error("Duplicate artwork manifest entry");
  const actual = await listImages(publicRoot);
  const unexpected = actual.filter((path) => !expected.has(path));
  if (unexpected.length) throw new Error(`Unregistered public artwork: ${unexpected.join(", ")}`);

  const hashes = new Map();
  for (const path of artworkPaths) {
    const image = await readFile(new URL(path, publicRoot));
    if (path.endsWith(".webp")) validateWebp(image, path);
    if (
      path.endsWith(".jpg") &&
      (image.length < 4 ||
        image.readUInt16BE(0) !== 0xffd8 ||
        image.readUInt16BE(image.length - 2) !== 0xffd9)
    ) {
      throw new Error(`Invalid or truncated JPEG: ${path}`);
    }
    if (
      path.endsWith(".avif") &&
      (image.length < 16 || image.subarray(4, 8).toString("ascii") !== "ftyp")
    ) {
      throw new Error(`Invalid AVIF: ${path}`);
    }
    const hash = createHash("sha256").update(image).digest("hex");
    if (hashes.has(hash)) throw new Error(`Duplicate artwork: ${path} and ${hashes.get(hash)}`);
    hashes.set(hash, path);
  }
  return artworkPaths.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const count = await validateArtwork();
  console.log(`Validated ${count} registered, unique static artwork files.`);
}
