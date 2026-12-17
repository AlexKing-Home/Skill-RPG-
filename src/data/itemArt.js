const rarities = ["common", "uncommon", "rare", "epic", "legendary", "unique"];
const weapons = ["oneHanded", "twoHanded", "rapier", "katana", "spear", "dagger", "dualWield"];
const equipment = [
  "shield",
  "helmet",
  "chest",
  "gloves",
  "pants",
  "boots",
  "cloak",
  "ring",
  "amulet",
];
import { asset } from "./assets.js";

/** Visual-only lookup; never modifies saved item identities or stats. */
export function getItemArt(item) {
  if (!item) return null;
  if (item.category === "consumable" && item.effect?.type === "heal") {
    return {
      backgroundImage: `url("${asset("ui/refresh/healing-potion.webp")}")`,
      backgroundSize: "contain",
      backgroundPosition: "center",
    };
  }
  let rows;
  let row;
  let atlas;
  if (item.category === "weapon") {
    rows = weapons;
    row = rows.indexOf(item.weaponType);
    atlas = "weapons";
  } else if (item.category === "armor") {
    rows = equipment;
    row = rows.indexOf(item.slot);
    atlas = "equipment";
  } else {
    return null;
  }
  if (row < 0) return null;
  const column = Math.max(0, rarities.indexOf(item.rarity));
  return {
    backgroundImage: `url("${asset(`ui/refresh/${atlas}.webp`)}")`,
    backgroundSize: `600% ${rows.length * 100}%`,
    backgroundPosition: `${(column / 5) * 100}% ${(row / (rows.length - 1)) * 100}%`,
  };
}
