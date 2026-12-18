import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { swampDeepPathArt, swampRootsBurrowArt } from "../src/data/swampSubLocations.js";

async function read(relativePath) {
  return readFile(new URL(relativePath, import.meta.url), "utf8");
}

const viewSource = await read("../src/components/LocationMapView.jsx");
const meadowSource = await read("../src/components/MeadowLocationView.jsx");
const artSource = await read("../src/data/swampLocationArt.js");
const subLocationsSource = await read("../src/data/swampSubLocations.js");
const cssSource = await read("../src/styles/world.css");
const mainSource = await read("../src/main.jsx");

const pointIds = [
  "swamp-arch",
  "swamp-deep-path",
  "swamp-tree",
  "swamp-pool",
  "swamp-cave",
  "swamp-statue",
  "swamp-remains",
  "swamp-roots",
  "swamp-bridge",
];

const paintedMarkerPixels = [
  [21, 17.6],
  [20.5, 76],
  [55, 14],
  [22, 60],
  [84, 19],
  [51, 34],
  [82, 41],
  [80, 76],
  [52.5, 51],
  [18, 41],
];
async function assertValidWebp(path) {
  const image = await readFile(new URL("../public" + path, import.meta.url));
  assert.equal(image.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(image.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(image.readUInt32LE(4) + 8, image.length);
  assert.ok(image.length > 10000);
}

test("swamp node renders the approved base scene", () => {
  assert.match(viewSource, /\.\.\/data\/swampLocationArt\.js/);
  assert.match(viewSource, /location\.nodeId === "swamp"/);
  assert.match(viewSource, /art: swampLocationArt/);
  assert.match(viewSource, /src=\{swampScene\.art\}/);
  assert.match(viewSource, /onLoad=\{\(\) => setSwampArtStatus\("ready"\)\}/);
  assert.match(artSource, /ui\/refresh\/swamp\.webp/);
  assert.match(mainSource, /import "\.\/styles\/world\.css"/);
  assert.match(cssSource, /\.location-map--swamp/);
});

test("approved swamp scene exposes all nine clickable interest points", () => {
  for (const pointId of pointIds) {
    assert.match(viewSource, new RegExp(`id: "${pointId}"`));
  }

  assert.match(viewSource, /className={`swamp-point/);
  assert.match(viewSource, /onClick=\{\(\) => handleObjectTap\(point\.id\)\}/);
  assert.match(viewSource, /onPointerDown=\{isSwamp \? handleSwampPointerDown : undefined\}/);
  assert.match(viewSource, /onPointerUp=\{isSwamp \? handleSwampPointerUp : undefined\}/);
  assert.match(viewSource, /SWAMP_TAP_RADIUS = 8/);
  assert.match(viewSource, /nearestDistance <= SWAMP_TAP_RADIUS/);
  assert.match(cssSource, /\.swamp-point/);
  assert.match(cssSource, /touch-action: manipulation/);
});

test("swamp transition actions switch to their supplied sublocation scenes", () => {
  assert.match(viewSource, /targetScene: "deep-path"/);
  assert.match(viewSource, /targetScene: "roots-burrow"/);
  assert.match(viewSource, /setSwampSceneId\(selectedObject\.targetScene\)/);
  assert.match(viewSource, /title: "Тропа в глубь болота"/);
  assert.match(viewSource, /title: "Нора среди корней"/);
  assert.match(viewSource, /Вернуться на Болото/);
});

test("both swamp sublocations and base use valid static WebP files", async () => {
  await assertValidWebp(swampDeepPathArt);
  await assertValidWebp(swampRootsBurrowArt);
  await assertValidWebp("/ui/refresh/swamp.webp");
  assert.match(subLocationsSource, /ui\/refresh\/swamp-deep\.webp/);
  assert.match(subLocationsSource, /ui\/refresh\/swamp-roots\.webp/);
});
test("swamp art and hotspots share responsive geometry", () => {
  assert.match(cssSource, /aspect-ratio: var\(--swamp-aspect, 4 \/ 5\)/);
  assert.match(cssSource, /object-fit: fill !important/);
  assert.match(viewSource, /aspect: "1199 \/ 1312"/);
  assert.match(viewSource, /point\.x/);
  assert.match(viewSource, /point\.y/);
});
test("all swamp hotspots align with measured marker centers", () => {
  for (const [x, y] of paintedMarkerPixels)
    assert.match(viewSource, new RegExp(`x: ${x},\\s+y: ${y}`));
});
test("all sublocation points are inspect-only and return remains available", () => {
  assert.equal((viewSource.match(/inspect\(\s*"deep-/g) ?? []).length, 7);
  assert.equal((viewSource.match(/inspect\(\s*"roots-/g) ?? []).length, 8);
  assert.match(viewSource, /points: deepPoints/);
  assert.match(viewSource, /points: rootsPoints/);
  assert.match(viewSource, /isSwamp && !isBaseSwamp/);
});
test("swamp points stay disabled until its scene image is loaded", () => {
  assert.match(viewSource, /const \[swampArtStatus, setSwampArtStatus\] = useState\("loading"\)/);
  assert.match(viewSource, /if \(!isSwamp \|\| swampArtStatus !== "ready"\) return/);
  assert.match(viewSource, /isSwamp &&\s+swampArtStatus === "ready" &&\s+swampScene\.points\.map/);
  assert.match(viewSource, /Дождитесь загрузки изображения болота/);
});

test("existing meadow npc and chest interactions remain in place", () => {
  assert.match(meadowSource, /field-npc-wanderer/);
  assert.match(meadowSource, /field-chest-01/);
  assert.match(meadowSource, /onOpenChest/);
});
