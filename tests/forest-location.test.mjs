import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const screen = await read("../src/screens/CharacterScreen.jsx");
const view = await read("../src/components/ForestLocationView.jsx");
const styles = await read("../src/styles/location-scenes.css");
const forestArtModule = await read("../src/data/forestLocationArt.js");

test("forest node opens its dedicated artwork view", () => {
  assert.match(screen, /ForestLocationView/);
  assert.match(screen, /location\.nodeId === "forest"/);
  assert.match(screen, /lazy\(\(\) => import\("\.\.\/components\/ForestLocationView\.jsx"\)\)/);
  assert.match(view, /data\/forestLocationArt\.js/);
  assert.doesNotMatch(view, /assets\/forest-location\.webp/);
  assert.match(view, /location-map--forest/);
  assert.match(view, /<h1 id="forest-location-title">Лес<\/h1>/);
});

test("forest uses the optimized approved WebP", async () => {
  assert.match(forestArtModule, /ui\/refresh\/forest\.webp/);
  const artwork = await readFile(new URL("../public/ui/refresh/forest.webp", import.meta.url));
  assert.equal(artwork.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(artwork.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(artwork.readUInt32LE(4) + 8, artwork.length);
});

test("forest art stays visible and is not covered by generic map layers", () => {
  assert.match(styles, /\.location-map--forest::before/);
  assert.match(styles, /\.location-map--forest::after/);
  assert.match(styles, /content: none !important/);
  assert.match(styles, /opacity: 1 !important/);
  assert.match(styles, /visibility: visible !important/);
  assert.match(styles, /isolation: isolate/);
  assert.match(styles, /aspect-ratio: 4 \/ 5 !important/);
});

test("all eight painted forest markers are clickable", () => {
  const pointIds = [
    "forest-stone-arch",
    "forest-ancient-tree",
    "forest-root-tunnel",
    "forest-hunter-camp",
    "forest-wooden-bridge",
    "forest-fallen-log",
    "forest-old-shrine",
    "forest-signpost",
  ];

  for (const pointId of pointIds) assert.match(view, new RegExp(pointId));
  assert.match(view, /className={`forest-hotspot/);
  assert.match(view, /onClick={handleMapTap}/);
  assert.match(view, /MAP_TAP_RADIUS = 12\.5/);
  assert.match(view, /FOREST_ASPECT_RATIO = 1402 \/ 1122/);
  assert.match(styles, /\.forest-hotspot/);
  assert.match(styles, /touch-action: manipulation/);
  assert.match(styles, /clamp\(64px, 15%, 104px\)/);
});

test("forest hotspot centers match the eight painted gold markers", () => {
  assert.match(view, /x: 20\.9(?:0)?,\s*y: 18\.2(?:0)?/);
  assert.match(view, /x: 59\.1(?:0)?,\s*y: 17\.2(?:0)?/);
  assert.match(view, /x: 86\.4(?:0)?,\s*y: 21\.5(?:0)?/);
  assert.match(view, /x: 17\.6(?:0)?,\s*y: 46\.2(?:0)?/);
  assert.match(view, /x: 49(?:\.0+)?,\s*y: 53(?:\.0+)?/);
  assert.match(view, /x: 82(?:\.0+)?,\s*y: 44\.8(?:0)?/);
  assert.match(view, /x: 22\.7(?:0)?,\s*y: 75\.2(?:0)?/);
  assert.match(view, /x: 81\.1(?:0)?,\s*y: 75\.3(?:0)?/);
});
