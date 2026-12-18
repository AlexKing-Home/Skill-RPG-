import assert from "node:assert/strict";
import test from "node:test";
import { getCreationClassInfo } from "../src/data/creationClassInfo.js";
import { createCharacter, getSkinsByGender } from "../src/data/skins.js";
import { getCombatProfile } from "../src/data/combatProfiles.js";

test("each of the ten creation previews matches the real character and starter kit", () => {
  for (const gender of ["male", "female"]) {
    const visible = getSkinsByGender(gender);
    assert.equal(visible.length, 5);
    for (const skin of visible) {
      const info = getCreationClassInfo(skin);
      const character = createCharacter("Проверка", skin);
      assert.ok(info.description.length > 20, skin.id);
      assert.deepEqual(
        info.stats.map(({ key, value }) => [key, value]),
        ["attack", "defense", "health"].map((key) => [key, skin.stats[key]]),
      );
      assert.deepEqual(info.weapon, character.equipment.weapon1);
      assert.deepEqual(info.previewItems, [
        character.equipment.weapon1,
        character.equipment.chest,
        ...character.inventory,
      ]);
      assert.deepEqual(info.remainingItems, [
        character.equipment.gloves,
        character.equipment.boots,
      ]);
      assert.equal(info.coins, character.coins);
      assert.equal(
        getCombatProfile(character.classId, character.equipment).weaponType,
        info.weapon.weaponType,
      );
    }
  }
});
