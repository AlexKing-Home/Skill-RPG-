import assert from "node:assert/strict";
import test from "node:test";
import { validateWebp } from "../scripts/validate-art.mjs";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const screen = await read("../src/screens/CharacterScreen.jsx");
const view = await read("../src/components/RuinsLocationView.jsx");
const styles = await read("../src/styles/location-scenes.css");
const ruinsArtModule = await read("../src/data/ruinsLocationArt.js");

test("ruins node opens the dedicated approved location art", () => {
  assert.match(screen, /RuinsLocationView/);
  assert.match(screen, /location\.nodeId === "ruins"/);
  assert.match(view, /data\/ruinsLocationArt\.js/);
  assert.doesNotMatch(view, /data\/generated\/ruinsLocationArt\.js/);
  assert.doesNotMatch(view, /import\.meta\.env\.BASE_URL/);
  assert.doesNotMatch(view, /ui\/ruins-location\.webp/);
  assert.match(view, /location-map--ruins/);
  assert.match(view, /<h1 id="ruins-location-title">Руины<\/h1>/);
});

test("ruins artwork is a valid static WebP", async () => {
  assert.match(ruinsArtModule, /ui\/refresh\/ruins\.webp/);
  const image = await readFile(new URL("../public/ui/refresh/ruins.webp", import.meta.url));
  assert.equal(image.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(image.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(image.readUInt32LE(4) + 8, image.length);
});
test("static WebP validation rejects truncated RIFF files", async () => {
  const image = await readFile(new URL("../public/ui/refresh/ruins.webp", import.meta.url));
  assert.doesNotThrow(() => validateWebp(image));
  assert.throws(() => validateWebp(image.subarray(0, image.length - 1)), /truncated WebP/);
});

test("ruins art stays visible and is not covered by generic map layers", () => {
  assert.match(styles, /\.location-map--ruins::before/);
  assert.match(styles, /\.location-map--ruins::after/);
  assert.match(styles, /content: none !important/);
  assert.match(styles, /opacity: 1 !important/);
  assert.match(styles, /visibility: visible !important/);
  assert.match(styles, /isolation: isolate/);
});

test("all existing and additional painted ruins markers are clickable", () => {
  const pointIds = [
    "ruins-sealed-gate",
    "ruins-guardian-statue",
    "ruins-broken-column",
    "ruins-crypt-collapse",
    "ruins-ancient-circle",
    "ruins-shadow-passage",
    "ruins-fallen-statue",
    "ruins-stone-pedestal",
  ];

  pointIds.push("ruins-chest");
  for (const pointId of pointIds) assert.match(view, new RegExp(pointId));
  assert.match(view, /className={`ruins-hotspot/);
  assert.match(view, /onClick={handleMapTap}/);
  assert.match(view, /MAP_TAP_RADIUS = 12\.5/);
  assert.match(styles, /\.ruins-hotspot/);
  assert.match(styles, /touch-action: manipulation/);
  assert.match(styles, /clamp\(64px, 15%, 104px\)/);
});

test("ruins hotspot centers match the golden markers", () => {
  assert.match(view, /x: 21.7,\s*y: 17/);
  assert.match(view, /x: 84,\s*y: 26/);
  assert.match(view, /x: 84,\s*y: 44/);
  assert.match(view, /x: 50.8,\s*y: 57.7/);
  assert.match(view, /x: 52,\s*y: 36/);
  assert.match(view, /x: 58,\s*y: 14/);
  assert.match(view, /x: 18.3,\s*y: 77/);
  assert.match(view, /x: 18.4,\s*y: 43/);
  assert.match(view, /x: 80.5,\s*y: 79.5/);
});
