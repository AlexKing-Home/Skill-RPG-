import { readFile } from "node:fs/promises";

const artwork = [
  "floor-one-map",
  "swamp-location",
  "ruins-location",
  "forest-location",
  "dungeon-location",
  "meadow-location",
  "settlement-location",
  "start-city-location",
  "swamp-deep-path",
  "swamp-roots-burrow",
  "wild-boar",
];

export function validateWebp(image, label) {
  const declaredSize = image.length >= 8 ? image.readUInt32LE(4) + 8 : 0;
  if (
    image.length < 12 ||
    image.subarray(0, 4).toString("ascii") !== "RIFF" ||
    image.subarray(8, 12).toString("ascii") !== "WEBP" ||
    declaredSize !== image.length
  ) {
    throw new Error(`${label} artwork source is invalid`);
  }
}

// Keep assets:prepare as a compatibility command; source WebP files are now committed.
for (const name of artwork) {
  const image = await readFile(new URL(`../public/ui/${name}.webp`, import.meta.url));
  validateWebp(image, name);
  console.log(`Validated ${name} artwork: ${image.length} bytes`);
}
