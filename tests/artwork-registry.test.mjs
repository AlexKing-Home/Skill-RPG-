import assert from "node:assert/strict";
import test from "node:test";
import { artworkPaths, validateArtwork } from "../scripts/validate-art.mjs";
import { skins, getSkinsByGender, createCharacter } from "../src/data/skins.js";
import { getItemArt } from "../src/data/itemArt.js";
import { normalizeCharacter } from "../src/utils/storage.js";
import { wildBoarArt } from "../src/data/wildBoarArt.js";

const localPath = (url) => new URL(url, "https://game.local").pathname.slice(1);
const registry = new Set(artworkPaths);
test("all registered artwork is present, complete and unique", async () => {
  assert.equal(await validateArtwork(), artworkPaths.length);
});

test("all twelve saved skin identities and ten visible creation variants retain their art", () => {
  for (const skin of skins) {
    assert.ok(registry.has(localPath(skin.image)), skin.id);
    const normalized = normalizeCharacter(createCharacter("Legacy Hero", skin));
    assert.equal(normalized.skinId, skin.id);
    assert.ok(registry.has(localPath(normalized.skinImage)), skin.id);
  }
  for (const gender of ["male", "female"]) {
    for (const skin of getSkinsByGender(gender)) {
      assert.ok(registry.has(`ui/refresh/portrait-${skin.id}.webp`));
    }
  }
});

test("both dynamic equipment atlases and the approved boar have registered resources", () => {
  for (const item of [
    { category: "weapon", weaponType: "oneHanded", rarity: "common" },
    { category: "armor", slot: "helmet", rarity: "epic" },
    { category: "consumable", effect: { type: "heal" } },
  ]) {
    const path = getItemArt(item).backgroundImage.match(/url\("(.*)"\)/)[1];
    assert.ok(registry.has(localPath(path)));
  }
  assert.ok(registry.has(localPath(wildBoarArt)));
});

test("restored katana and rapier variants use the existing matching combat profiles", async () => {
  const { getCombatProfile } = await import("../src/data/combatProfiles.js");
  for (const skin of skins.filter((entry) => ["katana", "rapier"].includes(entry.classId))) {
    const hero = normalizeCharacter(createCharacter("Hero", skin));
    assert.equal(hero.equipment.weapon1.weaponType, skin.classId);
    const profile = getCombatProfile(skin.classId, hero.equipment);
    assert.equal(profile.masteryKey, skin.classId);
    assert.ok(profile.skills.length > 0);
    assert.equal(getCombatProfile(skin.classId).weaponType, skin.classId);
  }
});
