import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { getItemArt } from "../src/data/itemArt.js";
import { EQUIPMENT_CATALOG } from "../src/data/equipmentCatalog.js";

test("every supported weapon type and rarity maps to actual art without changing item data", () => {
  for (const item of EQUIPMENT_CATALOG) {
    const snapshot = structuredClone(item);
    const art = getItemArt(item);
    if (item.weaponType === "bow") assert.equal(art, null);
    else {
      assert.ok(art);
      assert.match(art.backgroundImage, /weapons\.webp/);
      assert.equal(art.backgroundSize, "600% 700%");
    }
    assert.deepEqual(item, snapshot);
  }
  assert.notEqual(
    getItemArt({ category: "weapon", weaponType: "oneHanded", rarity: "common" })
      .backgroundPosition,
    getItemArt({ category: "weapon", weaponType: "oneHanded", rarity: "unique" })
      .backgroundPosition,
  );
  assert.match(
    getItemArt({ category: "armor", slot: "helmet", rarity: "rare" }).backgroundImage,
    /equipment\.webp/,
  );
  assert.equal(getItemArt({ category: "consumable" }), null);
});

test("approved atlas files are complete local WebP assets", async () => {
  for (const file of ["weapons", "equipment", "navigation"]) {
    const content = await readFile(new URL(`../public/ui/refresh/${file}.webp`, import.meta.url));
    assert.equal(content.toString("ascii", 0, 4), "RIFF");
    assert.equal(content.toString("ascii", 8, 12), "WEBP");
    assert.equal(content.readUInt32LE(4) + 8, content.length);
  }
});
