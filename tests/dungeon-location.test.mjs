import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const screen = await read("../src/screens/CharacterScreen.jsx");
const view = await read("../src/components/DungeonLocationView.jsx");
const styles = await read("../src/styles/location-scenes.css");
const art = await read("../src/data/dungeonLocationArt.js");

test("dungeon node opens the dedicated dungeon artwork", () => {
  assert.match(screen, /DungeonLocationView/);
  assert.match(screen, /location\.nodeId === "dungeon"/);
  assert.match(view, /data\/dungeonLocationArt\.js/);
  assert.match(view, /location-map--dungeon/);
  assert.match(view, /<h1 id="dungeon-location-title">Подземелье<\/h1>/);
});

test("dungeon artwork is a valid static WebP", async () => {
  assert.match(art, /ui\/refresh\/dungeon\.webp/);
  const image = await readFile(new URL("../public/ui/refresh/dungeon.webp", import.meta.url));
  assert.equal(image.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(image.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(image.readUInt32LE(4) + 8, image.length);
});
test("dungeon art stays visible above generic map layers", () => {
  assert.match(styles, /\.location-map--dungeon::before/);
  assert.match(styles, /\.location-map--dungeon::after/);
  assert.match(styles, /content: none !important/);
  assert.match(styles, /opacity: 1 !important/);
  assert.match(styles, /visibility: visible !important/);
  assert.match(styles, /isolation: isolate/);
});

test("all existing and additional painted dungeon markers are clickable", () => {
  const pointIds = [
    "dungeon-sealed-gate",
    "dungeon-silent-guardian",
    "dungeon-sarcophagus",
    "dungeon-blue-passage",
    "dungeon-abyss-bridge",
    "dungeon-deep-chasm",
    "dungeon-bone-niche",
    "dungeon-rune-circle",
  ];

  pointIds.push("dungeon-chest");
  for (const pointId of pointIds) assert.match(view, new RegExp(pointId));
  assert.match(view, /className={`dungeon-hotspot/);
  assert.match(view, /onClick={handleMapTap}/);
  assert.match(view, /MAP_TAP_RADIUS = 12\.5/);
  assert.match(styles, /\.dungeon-hotspot/);
  assert.match(styles, /touch-action: manipulation/);
  assert.match(styles, /clamp\(64px, 15%, 104px\)/);
});

test("dungeon hotspot centers match the golden markers", () => {
  assert.match(view, /x: 57,\s*y: 15/);
  assert.match(view, /x: 84,\s*y: 20/);
  assert.match(view, /x: 19,\s*y: 16/);
  assert.match(view, /x: 83,\s*y: 44.5/);
  assert.match(view, /x: 50.5,\s*y: 56.5/);
  assert.match(view, /x: 16.4,\s*y: 76.3/);
  assert.match(view, /x: 17,\s*y: 43/);
  assert.match(view, /x: 50.5,\s*y: 35.5/);
  assert.match(view, /x: 79,\s*y: 78.7/);
});
