import {
  EQUIPMENT_RARITIES,
  COMMON_EFFECTS,
  WEAPON_CATALOG_CONFIG,
} from "./equipment/equipmentCatalogConfig.js";
export { EQUIPMENT_RARITIES } from "./equipment/equipmentCatalogConfig.js";

function getRarity(level) {
  return EQUIPMENT_RARITIES.find(
    ({ fromLevel, toLevel }) => level >= fromLevel && level <= toLevel,
  );
}

function getMasteryRequirement(index) {
  return Math.round((((index - 1) / 49) * 1000) / 25) * 25;
}

function createNames(config) {
  const regularNames = config.themes
    .flatMap((theme) => config.bases.map((base) => `${base} ${theme}`))
    .slice(0, 46);

  return [...regularNames, ...config.uniqueNames];
}

function createWeaponItem(masteryKey, config, name, index) {
  const level = index + 1;
  const tier = 1 + Math.floor(index / 8);
  const rarity = getRarity(level);
  const isUnique = rarity.id === "unique";
  const specialEffect = isUnique
    ? config.uniqueEffects[level - 47]
    : COMMON_EFFECTS[index % COMMON_EFFECTS.length](tier);

  return {
    id: `${masteryKey}-weapon-${String(level).padStart(2, "0")}`,
    category: "weapon",
    slot: "weapon1",
    weaponType: masteryKey,
    typeLabel: config.label,
    name,
    level,
    rarity: rarity.id,
    rarityLabel: rarity.label,
    baseStats: {
      attack: Math.max(1, 3 + level + config.attack + tier),
    },
    bonusStats: {
      accuracy: Math.max(0, Math.floor(level / 6) + config.accuracy),
      critChancePercent: Math.max(0, Math.floor(level / 10) + config.crit),
    },
    durability: {
      current: 70 + level * 2 + tier * 5,
      max: 70 + level * 2 + tier * 5,
    },
    enhancement: {
      level: 0,
      max: rarity.maxEnhancement,
    },
    specialEffect,
    requirements: {
      heroLevel: Math.max(1, level - 3),
      mastery: {
        key: masteryKey,
        value: Math.min(1000, getMasteryRequirement(level)),
      },
    },
  };
}

export const EQUIPMENT_CATALOG = Object.entries(WEAPON_CATALOG_CONFIG).flatMap(
  ([masteryKey, config]) =>
    createNames(config).map((name, index) => createWeaponItem(masteryKey, config, name, index)),
);

export const EQUIPMENT_BY_ID = new Map(EQUIPMENT_CATALOG.map((item) => [item.id, item]));

export function getEquipmentById(itemId) {
  return EQUIPMENT_BY_ID.get(itemId) ?? null;
}

export function getWeaponsByMastery(masteryKey) {
  return EQUIPMENT_CATALOG.filter((item) => item.weaponType === masteryKey);
}

export function canMeetEquipmentRequirements(item, heroLevel, skillMastery = {}) {
  if (!item?.requirements) return false;

  const masteryRequirement = item.requirements.mastery;
  if (!(heroLevel >= item.requirements.heroLevel)) return false;
  if (item.weaponType === "dualWield" && (skillMastery.oneHanded ?? 0) < 1000) return false;
  if (!masteryRequirement) return true;

  return (skillMastery[masteryRequirement.key] ?? 0) >= masteryRequirement.value;
}
