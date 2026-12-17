import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const screen = await read("../src/screens/CharacterScreen.jsx");
const view = await read("../src/components/StartCityLocationView.jsx");
const art = await read("../src/data/startCityLocationArt.js");
const styles = await read("../src/styles/location-scenes.css");

test("start city uses the approved generated city scene", () => {
  assert.match(screen, /StartCityLocationView/);
  assert.match(screen, /location\.nodeId === "start-city"/);
  assert.match(view, /startCityLocationArt/);
  assert.match(view, /location-map--start-city/);
  assert.match(art, /ui\/refresh\/city\.webp/);
});

test("all visible start-city markers are clickable", () => {
  const pointIds = [
    "city-gate",
    "city-forge",
    "city-inn",
    "city-notice-board",
    "city-fountain",
    "city-market",
    "city-west-alley",
    "city-shrine",
    "city-caravan",
    "city-training-yard",
  ];

  for (const pointId of pointIds) assert.match(view, new RegExp(pointId));
  assert.match(view, /className={`city-hotspot/);
  assert.match(view, /onClick={handleMapTap}/);
  assert.match(view, /MAP_TAP_RADIUS = 13\.5/);
  assert.match(styles, /\.city-hotspot/);
  assert.match(styles, /touch-action: manipulation/);
  assert.match(styles, /clamp\(58px, 11%, 92px\)/);
});

test("start-city hotspot centers are tied to the painted marker coordinates", () => {
  assert.match(view, /x: 50,\s*y: 9\.7/);
  assert.match(view, /x: 19\.4,\s*y: 23\.1/);
  assert.match(view, /x: 83,\s*y: 22\.8/);
  assert.match(view, /x: 18,\s*y: 42\.8/);
  assert.match(view, /x: 50\.3,\s*y: 55\.2/);
  assert.match(view, /x: 83,\s*y: 42\.8/);
  assert.match(view, /x: 19\.7,\s*y: 64\.4/);
  assert.match(view, /x: 82\.5,\s*y: 64\.8/);
  assert.match(view, /x: 19\.9,\s*y: 85\.5/);
  assert.match(view, /x: 75,\s*y: 86/);
});

test("blacksmith interaction opens weapon upgrade and repair services", () => {
  assert.match(view, /action: "Говорить с кузнецом"/);
  assert.match(view, /FORGE_SERVICES/);
  assert.match(view, /label: "Улучшение оружия"/);
  assert.match(view, /label: "Ремонт оружия"/);
  assert.match(view, /label: "Поговорить"/);
  assert.match(view, /setForgeMenuOpen\(true\)/);
  assert.match(view, /selectForgeService/);
  assert.match(view, /aria-label="Услуги кузнеца"/);
});

test("innkeeper interaction opens sell buy and talk services", () => {
  assert.match(view, /action: "Говорить с трактирщиком"/);
  assert.match(view, /INN_SERVICES/);
  assert.match(view, /label: "Продать"/);
  assert.match(view, /label: "Купить"/);
  assert.match(view, /label: "Поговорить"/);
  assert.match(view, /setInnMenuOpen\(true\)/);
  assert.match(view, /selectInnService/);
  assert.match(view, /aria-label="Услуги трактирщика"/);
});

test("priest interaction opens blessing and healing potion services", () => {
  assert.match(view, /action: "Говорить со священником"/);
  assert.match(view, /SHRINE_SERVICES/);
  assert.match(view, /label: "Благословить оружие"/);
  assert.match(view, /label: "Купить лечебное зелье"/);
  assert.match(view, /label: "Поговорить"/);
  assert.match(view, /setShrineMenuOpen\(true\)/);
  assert.match(view, /selectShrineService/);
  assert.match(view, /aria-label="Услуги священника"/);
});

test("training yard opens battle practice mode", () => {
  assert.match(view, /action: "Тренировка с манекеном"/);
  assert.match(view, /StartCityLocationView\(\{ onStartTraining \}\)/);
  assert.match(view, /selectedObject\.id === "city-training-yard"/);
  assert.match(view, /onStartTraining\?\.\(\)/);
  assert.match(screen, /onStartTraining=\{handleStartTraining\}/);
});
