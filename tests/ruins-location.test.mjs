import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const screen = await read("../src/screens/CharacterScreen.jsx");
const view = await read("../src/components/RuinsLocationView.jsx");
const styles = await read("../src/styles/location-scenes.css");
const ruinsArtModule = await read("../src/data/ruinsLocationArt.js");
const materializer = await read("../scripts/materialize-art.mjs");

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

test("ruins artwork is a committed WebP file", async () => {
  assert.match(ruinsArtModule, /ui\/ruins-location\.webp/);
  const image = await readFile(new URL("../public/ui/ruins-location.webp", import.meta.url));
  assert.equal(image.readUInt32LE(4) + 8, image.length);
  assert.equal(image.subarray(8, 12).toString("ascii"), "WEBP");
});

test("materialized WebP validation rejects truncated RIFF files", () => {
  assert.match(materializer, /image\.readUInt32LE\(4\) \+ 8/);
  assert.match(materializer, /declaredSize !== image\.length/);
});

test("ruins art stays visible and is not covered by generic map layers", () => {
  assert.match(styles, /\.location-map--ruins::before/);
  assert.match(styles, /\.location-map--ruins::after/);
  assert.match(styles, /content: none !important/);
  assert.match(styles, /opacity: 1 !important/);
  assert.match(styles, /visibility: visible !important/);
  assert.match(styles, /isolation: isolate/);
});

test("all eight painted ruins markers are clickable", () => {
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

  for (const pointId of pointIds) assert.match(view, new RegExp(pointId));
  assert.match(view, /className={`ruins-hotspot/);
  assert.match(view, /onClick={handleMapTap}/);
  assert.match(view, /MAP_TAP_RADIUS = 12\.5/);
  assert.match(styles, /\.ruins-hotspot/);
  assert.match(styles, /touch-action: manipulation/);
  assert.match(styles, /clamp\(64px, 15%, 104px\)/);
});

test("ruins hotspot centers match the painted blue markers", () => {
  assert.match(view, /x: 23\.34,\s*y: 23\.95/);
  assert.match(view, /x: 83\.71,\s*y: 21\.88/);
  assert.match(view, /x: 13\.36,\s*y: 39\.4/);
  assert.match(view, /x: 67\.81,\s*y: 41\.78/);
  assert.match(view, /x: 31\.87,\s*y: 56\.27/);
  assert.match(view, /x: 75\.35,\s*y: 68\.53/);
  assert.match(view, /x: 12\.26,\s*y: 81\.45/);
  assert.match(view, /x: 50\.05,\s*y: 84\.28/);
});
