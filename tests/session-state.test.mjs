import assert from "node:assert/strict";
import test from "node:test";
import { createCharacter, skins } from "../src/data/skins.js";
import { getCombatProfile } from "../src/data/combatProfiles.js";
import { wildBoarEncounter } from "../src/data/travelEncounters.js";
import { normalizeCharacter } from "../src/utils/storage.js";
import {
  createSession,
  deriveSession,
  changeCharacteristic,
  changeEquipment,
  playerAction,
  enemyTick,
  regenerateHealth,
  finishBattle,
  rest,
  travel,
  startEncounter,
  flee,
  openChest,
} from "../src/game/sessionState.js";

function hero() {
  return createSession(createCharacter("Test", skins[0]), 0);
}

function fight(state = hero()) {
  return { ...state, ...startEncounter(state, wildBoarEncounter, 0) };
}

test("session derives equipment bonuses without changing saved base stats", () => {
  const state = hero();
  const original = structuredClone(state);
  assert.equal(deriveSession(state).combatStats.attack, state.stats.attack + 8);
  const restored = createSession(normalizeCharacter(state), 0);
  assert.equal(deriveSession(restored).combatStats.attack, state.stats.attack + 8);
  assert.deepEqual(state, original);
  const removed = { ...state, ...changeEquipment(state, "weapon1", true) };
  assert.equal(deriveSession(removed).combatStats.attack, state.stats.attack);
});

test("characteristic transitions respect point budget and clamp resources", () => {
  let state = hero();
  for (let i = 0; i < 10; i++) state = { ...state, ...changeCharacteristic(state, "endurance", 1) };
  assert.equal(deriveSession(state).characteristicPoints, 0);
  assert.equal(changeCharacteristic(state, "strength", 1), null);
  assert.equal(deriveSession(state).maxStamina, 20);
  state = { ...state, currentStamina: 20 };
  const patch = changeCharacteristic(state, "endurance", -1);
  assert.equal(patch.currentStamina, 19);
  assert.equal(patch.characteristicPoints, 1);
});

test("skill action commits damage, stamina, mastery and loot together", () => {
  const state = fight();
  const skill = getCombatProfile(state.classId, state.equipment).skills[0];
  const before = { ...state, activeEncounter: { ...state.activeEncounter, currentHealth: 1 } };
  const result = playerAction(before, { skill }, 0, () => 0);
  assert.equal(result.accepted, true);
  assert.equal(result.changes.activeEncounter.status, "victory");
  assert.equal(result.changes.activeEncounter.rewardGranted, true);
  assert.equal(result.changes.currentStamina, before.currentStamina - skill.staminaCost);
  assert.equal(result.changes.skillMastery.oneHanded, 1);
  assert.equal(result.changes.coins, 105);
  const won = { ...before, ...result.changes };
  assert.equal(playerAction(won, { skill }, 0).accepted, false);
  assert.equal(enemyTick(won, 99999), null);
  assert.equal(before.coins, 100);
});

test("enemy timer uses equipped defense, and finishing defeat restores resources in city", () => {
  const state = { ...fight(), currentHealth: 1 };
  assert.equal(enemyTick(state, 4499), null);
  const patch = enemyTick(state, 4500);
  assert.equal(patch.currentHealth, 0);
  assert.equal(patch.activeEncounter.status, "defeat");
  const recovered = finishBattle({ ...state, ...patch });
  assert.equal(recovered.location.nodeId, "start-city");
  assert.equal(recovered.currentHealth, deriveSession(state).maxHealth);
  assert.equal(recovered.currentStamina, deriveSession(state).maxStamina);
});

test("travel and rest are blocked during encounters, flee clears the encounter", () => {
  const state = fight();
  assert.equal(travel(state, "forest"), null);
  assert.equal(rest(state), null);
  assert.equal(finishBattle(state), null);
  assert.equal(startEncounter(state, wildBoarEncounter, 0), null);
  const free = { ...state, ...flee(state), currentStamina: 0 };
  assert.equal(travel(free, "forest").location.nodeId, "forest");
  assert.equal(rest(free).currentStamina, deriveSession(state).maxStamina);
  assert.equal(flee(free), null);
});

test("chest and regeneration transitions preserve existing rules", () => {
  let state = hero();
  const patch = openChest(state, "field-chest-01");
  assert.deepEqual(patch.worldState.openedChests, ["field-chest-01"]);
  state = { ...state, ...patch };
  assert.equal(openChest(state, "field-chest-01"), null);
  assert.equal(regenerateHealth(state), null);
  state = { ...state, ...changeCharacteristic(state, "will", 1) };
  assert.equal(regenerateHealth(state).currentHealth, state.currentHealth + 10);
  assert.equal(regenerateHealth({ ...state, currentHealth: 0 }), null);
});

test("existing encounter resumes with saved health and location", () => {
  const state = fight({ ...hero(), ...travel(hero(), "forest") });
  const saved = {
    ...state,
    activeEncounter: { ...state.activeEncounter, currentHealth: 8 },
    currentHealth: 50,
  };
  const resumed = createSession(normalizeCharacter(saved), 10000);
  assert.equal(resumed.activeEncounter.currentHealth, 8);
  assert.equal(resumed.currentHealth, 50);
  assert.equal(resumed.location.nodeId, "forest");
  assert.equal(resumed.activeEncounter.nextAttackAt, saved.activeEncounter.nextAttackAt);
});
