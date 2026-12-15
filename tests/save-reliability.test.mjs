import assert from "node:assert/strict";
import test from "node:test";
import { createCharacter, skins } from "../src/data/skins.js";
import { createSession, startEncounter } from "../src/game/sessionState.js";
import { wildBoarEncounter } from "../src/data/travelEncounters.js";
import {
  SAVE_KEY,
  BACKUP_KEY,
  loadSave,
  saveCharacter,
  restoreBackup,
  exportProgress,
  parseProgress,
  importProgress,
  MAX_SAVE_LENGTH,
} from "../src/utils/storage.js";

function withStorage(run) {
  const previous = globalThis.localStorage;
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  globalThis.localStorage = storage;
  try {
    run(data, storage);
  } finally {
    globalThis.localStorage = previous;
  }
}
const hero = () => createCharacter("Test", skins[0]);

test("first save creates both copies and updates rotate the previous valid snapshot", () =>
  withStorage((data) => {
    assert.equal(loadSave().status, "missing");
    assert.equal(saveCharacter(hero()).ok, true);
    assert.equal(data.get(SAVE_KEY), data.get(BACKUP_KEY));
    const state = { ...loadSave().character, coins: 123 };
    assert.equal(saveCharacter(state).ok, true);
    assert.equal(loadSave().character.coins, 123);
    assert.equal(JSON.parse(data.get(BACKUP_KEY)).coins, 100);
    assert.equal(saveCharacter(state).ok, true);
    assert.equal(JSON.parse(data.get(BACKUP_KEY)).coins, 100);
  }));

test("damaged or absent primary recovers backup and repairs the primary", () =>
  withStorage((data) => {
    saveCharacter(hero());
    saveCharacter({ ...hero(), coins: 125 });
    data.set(SAVE_KEY, "{broken");
    assert.equal(loadSave().status, "recovered");
    assert.equal(loadSave().character.coins, 100);
    assert.equal(data.get(SAVE_KEY), data.get(BACKUP_KEY));
    data.delete(SAVE_KEY);
    assert.equal(loadSave().status, "recovered");
  }));

test("structural corruption does not silently replace inventory or a good backup", () =>
  withStorage((data) => {
    saveCharacter(hero());
    const backup = data.get(BACKUP_KEY);
    data.set(SAVE_KEY, JSON.stringify({ ...hero(), inventory: [null] }));
    assert.equal(saveCharacter({ ...hero(), coins: 77 }).ok, true);
    assert.equal(data.get(BACKUP_KEY), backup);
    assert.equal(loadSave().character.coins, 77);
    const prior = data.get(SAVE_KEY);
    assert.equal(saveCharacter({ ...hero(), stats: [] }).ok, false);
    assert.equal(data.get(SAVE_KEY), prior);
  }));

test("unrecoverable data and future versions are not automatically overwritten", () =>
  withStorage((data) => {
    data.set(SAVE_KEY, "{}");
    data.set(BACKUP_KEY, "bad");
    assert.equal(loadSave().status, "corrupt");
    assert.equal(data.get(SAVE_KEY), "{}");
    const future = JSON.stringify({ ...hero(), version: 8 });
    data.set(SAVE_KEY, future);
    assert.equal(loadSave().status, "unsupported");
    assert.equal(saveCharacter(hero()).ok, false);
    assert.equal(data.get(SAVE_KEY), future);
  }));

test("write errors preserve the last verified primary and report failure", () =>
  withStorage((data, storage) => {
    saveCharacter(hero());
    const prior = data.get(SAVE_KEY);
    const write = storage.setItem;
    storage.setItem = (key, value) => {
      if (key === SAVE_KEY) throw new Error("quota");
      write(key, value);
    };
    assert.equal(saveCharacter({ ...hero(), coins: 9 }).ok, false);
    assert.equal(data.get(SAVE_KEY), prior);
    assert.equal(data.get(BACKUP_KEY), prior);
    data.delete(SAVE_KEY);
    const recovered = loadSave();
    assert.equal(recovered.status, "recovered");
    assert.equal(recovered.repairFailed, true);
    assert.equal(recovered.character.coins, 100);
  }));

test("backup write failure prevents primary replacement", () =>
  withStorage((data, storage) => {
    saveCharacter(hero());
    const prior = data.get(SAVE_KEY);
    storage.setItem = () => {
      throw new Error("quota");
    };
    assert.equal(saveCharacter({ ...hero(), coins: 9 }).ok, false);
    assert.equal(data.get(SAVE_KEY), prior);
  }));

test("manual restore swaps previous and current verified progress", () =>
  withStorage(() => {
    saveCharacter(hero());
    saveCharacter({ ...hero(), coins: 42 });
    assert.equal(restoreBackup().ok, true);
    assert.equal(loadSave().character.coins, 100);
    assert.equal(restoreBackup().ok, true);
    assert.equal(loadSave().character.coins, 42);
  }));

test("portable export preserves battle, inventory, mastery, world and base stats", () =>
  withStorage(() => {
    const session = createSession(hero(), 0);
    const state = {
      ...session,
      ...startEncounter(session, wildBoarEncounter, 0),
      currentHealth: 55,
      currentStamina: 3,
      skillMastery: { ...session.skillMastery, oneHanded: 90 },
      coins: 777,
      worldState: { ...session.worldState, openedChests: ["field-chest-01"] },
    };
    const exported = exportProgress(state);
    assert.ok(exported);
    assert.equal(JSON.parse(exported).character.skinImage, undefined);
    assert.equal(JSON.parse(exported).character.activeEncounter.image, undefined);
    assert.equal(importProgress(exported).ok, true);
    const loaded = loadSave().character;
    for (const key of [
      "coins",
      "skillMastery",
      "inventory",
      "equipment",
      "stats",
      "worldState",
      "currentHealth",
      "currentStamina",
      "activeEncounter",
    ]) {
      assert.deepEqual(loaded[key], state[key], key);
    }
  }));

test("raw legacy save imports and migrates without resetting mastery", () =>
  withStorage(() => {
    const { inventory: _inventory, coins: _coins, ...old } = hero();
    const raw = JSON.stringify({
      ...old,
      version: 6,
      equipment: {},
      skillMastery: { oneHanded: 30 },
    });
    assert.equal(importProgress(raw).ok, true);
    const loaded = loadSave().character;
    assert.equal(loaded.version, 7);
    assert.equal(loaded.skillMastery.oneHanded, 30);
    assert.equal(loaded.coins, 100);
    assert.equal(loaded.inventory[0].quantity, 2);
  }));

test("invalid imports and unsupported wrappers leave both stored copies intact", () =>
  withStorage((data) => {
    saveCharacter(hero());
    const before = new Map(data);
    const invalid = [
      "not json",
      "[]",
      JSON.stringify({ ...hero(), coins: -1 }),
      JSON.stringify({ ...hero(), skillMastery: { oneHanded: 1001 } }),
      JSON.stringify({ ...hero(), stats: { ...hero().stats, will: 500 } }),
      JSON.stringify({ ...hero(), worldState: { openedChests: "bad" } }),
      JSON.stringify({
        ...hero(),
        activeEncounter: { id: "wild-boar", reward: { items: null, coins: 10 } },
      }),
      JSON.stringify({ format: "skill-rpg-save", exportVersion: 2, character: hero() }),
      " ".repeat(MAX_SAVE_LENGTH + 1),
    ];
    for (const text of invalid) {
      assert.notEqual(parseProgress(text).status, "ok");
      assert.equal(importProgress(text).ok, false);
      assert.deepEqual(data, before);
    }
  }));

test("opening an old valid primary initializes its backup", () =>
  withStorage((data) => {
    const raw = JSON.stringify(hero());
    data.set(SAVE_KEY, raw);
    const result = loadSave();
    assert.equal(result.status, "ok");
    assert.equal(result.hasBackup, true);
    assert.equal(JSON.parse(data.get(BACKUP_KEY)).nickname, "Test");
    assert.equal(data.get(SAVE_KEY), raw);
  }));
