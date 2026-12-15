import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  WILD_BOAR_ENCOUNTER_CHANCE,
  rollTravelEncounter,
  resolveTravelEncounter,
  shouldTriggerWildBoarEncounter,
} from "../src/data/travelEncounters.js";
import { getTravelRoute } from "../src/data/worldNavigation.js";

async function read(path) {
  return readFile(new URL(path, import.meta.url), "utf8");
}

const worldMapView = await read("../src/components/WorldMapView.jsx");
const characterScreen = await read("../src/screens/CharacterScreen.jsx");
const controller = await read("../src/game/useGameSession.js");
const session = await read("../src/game/sessionState.js");

test("wild boar encounter chance is exactly 50 percent", () => {
  assert.equal(WILD_BOAR_ENCOUNTER_CHANCE, 0.5);
  assert.equal(shouldTriggerWildBoarEncounter(0), true);
  assert.equal(shouldTriggerWildBoarEncounter(0.499999), true);
  assert.equal(shouldTriggerWildBoarEncounter(0.5), false);
  assert.equal(shouldTriggerWildBoarEncounter(0.99), false);
  assert.equal(rollTravelEncounter(0.25)?.name, "Дикий кабан");
  assert.equal(rollTravelEncounter(0.75), null);
  assert.equal(resolveTravelEncounter(null).name, "Дикий кабан");
  assert.equal(resolveTravelEncounter({ id: "wild-boar" }).name, "Дикий кабан");
  assert.ok(resolveTravelEncounter({ id: "wild-boar" }).image);
  assert.equal(resolveTravelEncounter({ id: "wild-boar" }).maxHealth, 25);
  assert.equal(resolveTravelEncounter({ id: "wild-boar" }).attack, 18);
  assert.equal(resolveTravelEncounter({ id: "wild-boar" }).defense, 2);
});

test("world travel is twice as slow and encounter interrupts the route", () => {
  const directRoute = getTravelRoute("swamp", "ruins");
  assert.equal(directRoute.travelMs, 1300);
  assert.match(worldMapView, /const TRAVEL_STEP_MS = 1300/);
  assert.match(worldMapView, /rollTravelEncounter\(\)/);
  assert.match(worldMapView, /onEncounter\?\./);
  assert.match(worldMapView, /clearTravelTimers\(\);\s*setIsTraveling\(false\)/);
});

test("wild boar attack automatically opens and locks the battle tab", () => {
  assert.match(controller, /function handleEncounter\(encounter\)/);
  assert.match(session, /createBattle\(resolveTravelEncounter\(encounter\), now\)/);
  assert.match(controller, /persist\(startEncounter\(snapshotRef\.current, encounter\)\)/);
  assert.match(controller, /setActiveTab\("battle"\)/);
  assert.match(characterScreen, /<BattleView[\s\S]*encounter=\{activeEncounter\}/);
  assert.match(characterScreen, /currentStamina=\{currentStamina\}/);
  assert.match(characterScreen, /maxStamina=\{maxStamina\}/);
  assert.match(
    characterScreen,
    /onSkillActivate=\{trainingMode \? \(\) => \(\{ activated: true \}\) : handleSkillActivate\}/,
  );
  assert.match(characterScreen, /onEncounter=\{handleEncounter\}/);
  assert.match(characterScreen, /const battleLocked = Boolean\(activeEncounter\)/);
  assert.match(characterScreen, /locked=\{battleLocked\}/);
});

test("active battle prevents travel until the explicit flee action clears the encounter", () => {
  assert.match(controller, /persist\(travel\(snapshotRef\.current, nodeId\)\)/);
  assert.match(controller, /function handleFleeBattle\(\)/);
  assert.match(controller, /persist\(flee\(snapshotRef\.current\)\)/);
  assert.match(controller, /setActiveTab\("map"\)/);
  assert.match(characterScreen, /onFlee=\{activeEncounter \? handleFleeBattle : undefined\}/);
});

test("legacy saved wild boar encounters are upgraded before battle resumes", () => {
  assert.match(
    session,
    /character\.activeEncounter\s*\?\s*resumeBattle\(\s*resolveTravelEncounter\(character\.activeEncounter\)/,
  );
});

test("battle view renders a visible enemy HP bar", async () => {
  const battleView = await read("../src/components/BattleView.jsx");
  assert.match(battleView, /battle-enemy-health/);
  assert.match(battleView, /enemyHealthPercent/);
  assert.match(battleView, /Здоровье противника/);
});
