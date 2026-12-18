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

test("all eight saved skin identities and six visible creation classes retain their art", () => {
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
