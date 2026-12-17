import { createEmptyEquipment } from "./equipment.js";

import {
  STARTER_COINS,
  STARTER_WEAPON_CONFIG,
  STARTER_ARMOR,
  STARTER_HEALING_POTION,
} from "./equipment/starterKitConfig.js";
export { STARTER_COINS, STARTER_HEALING_POTION } from "./equipment/starterKitConfig.js";

function createStarterWeapon(classId) {
  const config = STARTER_WEAPON_CONFIG[classId] ?? STARTER_WEAPON_CONFIG.swordsman;

  return {
    id: config.id,
    category: "weapon",
    slot: "weapon1",
    weaponType: config.weaponType,
    typeLabel: config.typeLabel,
    name: config.name,
    level: 1,
    rarity: "common",
    rarityLabel: "Обычный",
    baseStats: { attack: config.attack },
    bonusStats: {
      accuracy: 0,
      critChancePercent: config.critChancePercent,
    },
    durability: { current: 80, max: 80 },
    enhancement: { level: 0, max: 3 },
    specialEffect: null,
    requirements: {
      heroLevel: 1,
      mastery: { key: config.weaponType, value: 0 },
    },
  };
}

function cloneItem(item) {
  return structuredClone(item);
}

export function createStarterKit(classId) {
  const equipment = createEmptyEquipment();
  equipment.weapon1 = createStarterWeapon(classId);
  equipment.chest = cloneItem(STARTER_ARMOR.chest);
  equipment.gloves = cloneItem(STARTER_ARMOR.gloves);
  equipment.boots = cloneItem(STARTER_ARMOR.boots);

  return {
    equipment,
    inventory: [cloneItem(STARTER_HEALING_POTION)],
    coins: STARTER_COINS,
  };
}
