import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { createBattle, resolvePlayerAction } from "../src/data/combat.js";
import { getCombatProfile } from "../src/data/combatProfiles.js";
import { equipInventoryItem } from "../src/data/equipment.js";
import { getEquipmentById } from "../src/data/equipmentCatalog.js";
import { createStarterKit } from "../src/data/starterKit.js";
import { normalizeCharacter } from "../src/utils/storage.js";
import { createCharacter, skins } from "../src/data/skins.js";

test("equipment requires both hero level and weapon mastery", () => {
  const kit = createStarterKit("swordsman");
  const item = getEquipmentById("oneHanded-weapon-50");
  const inventory = [item];
  const attempt = (mastery) => equipInventoryItem(kit.equipment, inventory, item.id, mastery);
  assert.equal(attempt({ oneHanded: 1000 }).changed, false);
  const mastery = { oneHanded: 999, spear: 1000, dagger: 1000, bow: 1000, katana: 1000 };
  assert.equal(attempt(mastery).changed, false);
  assert.equal(attempt({ ...mastery, oneHanded: 1000 }).changed, true);
  assert.deepEqual(inventory, [item]);
});

test("armor needs no weapon mastery but dual wield requires one-handed mastery", () => {
  const kit = createStarterKit("swordsman");
  const armor = kit.equipment.chest;
  assert.equal(equipInventoryItem({}, [armor], armor.id).changed, true);
  const dual = getEquipmentById("dualWield-weapon-01");
  assert.equal(equipInventoryItem({}, [dual], dual.id).changed, false);
  assert.equal(equipInventoryItem({}, [dual], dual.id, { oneHanded: 1000 }).changed, true);
});

test("removed weapon disables weapon techniques, not basic attacks", () => {
  const hero = createCharacter("Test", skins[0]);
  const state = {
    ...hero,
    equipment: { ...hero.equipment, weapon1: null },
    activeEncounter: createBattle({ maxHealth: 25, defense: 2 }, 0),
  };
  assert.equal(getCombatProfile(state.classId, state.equipment).weaponType, "unarmed");
  assert.equal(resolvePlayerAction(state, { skill: { id: "slant" } }, 0).accepted, false);
  assert.equal(resolvePlayerAction(state, { direction: "left" }, 0).accepted, true);
});

test("combat validates skill identity, unlock and canonical stamina cost", () => {
  const hero = createCharacter("Test", skins[0]);
  const state = { ...hero, activeEncounter: createBattle({ maxHealth: 25, defense: 2 }, 0) };
  const skills = getCombatProfile(hero.classId, hero.equipment).skills;
  const locked = skills.find((skill) => skill.masteryRequired > 0);
  assert.equal(resolvePlayerAction(state, { skill: locked }, 0).accepted, false);
  assert.equal(resolvePlayerAction(state, { skill: { id: "fake" } }, 0).accepted, false);
  const skill = skills[0];
  const result = resolvePlayerAction(state, { skill: { ...skill, staminaCost: 0 } }, 0);
  assert.equal(result.accepted, true);
  assert.equal(result.changes.currentStamina, state.currentStamina - skill.staminaCost);
});

test("pre-inventory saves receive starter equipment once without resetting newer saves", () => {
  const hero = createCharacter("Test", skins[0]);
  const { inventory: _inventory, coins: _coins, ...legacy } = hero;
  const migrated = normalizeCharacter({ ...legacy, equipment: {} });
  assert.equal(migrated.coins, 100);
  assert.equal(migrated.equipment.weapon1.weaponType, "oneHanded");
  const current = { ...migrated, equipment: {}, inventory: [], coins: 0 };
  const normalized = normalizeCharacter(current);
  assert.equal(normalized.coins, 0);
  assert.equal(normalized.equipment.weapon1, null);
  assert.deepEqual(normalized.inventory, []);
});

test("leaving the training tab clears training mode", async () => {
  const source = await readFile(
    new URL("../src/screens/CharacterScreen.jsx", import.meta.url),
    "utf8",
  );
  assert.match(source, /if \(nextTab !== "battle"\) setTrainingMode\(false\)/);
});
