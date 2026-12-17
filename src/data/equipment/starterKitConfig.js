export const STARTER_COINS = 100;

export const STARTER_WEAPON_CONFIG = {
  swordsman: {
    id: "starter-one-handed-sword",
    name: "Учебный одноручный меч",
    typeLabel: "Одноручный меч",
    weaponType: "oneHanded",
    attack: 8,
    critChancePercent: 0,
  },
  spearman: {
    id: "starter-spear",
    name: "Учебное копьё",
    typeLabel: "Копьё",
    weaponType: "spear",
    attack: 8,
    critChancePercent: 0,
  },
  assassin: {
    id: "starter-dagger",
    name: "Учебный кинжал",
    typeLabel: "Кинжал",
    weaponType: "dagger",
    attack: 7,
    critChancePercent: 2,
  },
  archer: {
    id: "starter-bow",
    name: "Учебный лук",
    typeLabel: "Лук",
    weaponType: "bow",
    attack: 8,
    critChancePercent: 0,
  },
};

export const STARTER_ARMOR = {
  chest: {
    id: "starter-leather-jacket",
    category: "armor",
    slot: "chest",
    name: "Потрёпанная кожаная куртка",
    level: 1,
    rarity: "common",
    rarityLabel: "Обычный",
    baseStats: { defense: 2 },
    durability: { current: 60, max: 60 },
    enhancement: { level: 0, max: 3 },
    requirements: { heroLevel: 1 },
  },
  gloves: {
    id: "starter-leather-gloves",
    category: "armor",
    slot: "gloves",
    name: "Кожаные перчатки",
    level: 1,
    rarity: "common",
    rarityLabel: "Обычный",
    baseStats: { defense: 1 },
    durability: { current: 55, max: 55 },
    enhancement: { level: 0, max: 3 },
    requirements: { heroLevel: 1 },
  },
  boots: {
    id: "starter-leather-boots",
    category: "armor",
    slot: "boots",
    name: "Кожаные сапоги",
    level: 1,
    rarity: "common",
    rarityLabel: "Обычный",
    baseStats: { defense: 1 },
    durability: { current: 55, max: 55 },
    enhancement: { level: 0, max: 3 },
    requirements: { heroLevel: 1 },
  },
};

export const STARTER_HEALING_POTION = {
  id: "starter-healing-potion",
  category: "consumable",
  name: "Лечебное зелье",
  rarity: "common",
  rarityLabel: "Обычный",
  quantity: 2,
  effect: {
    type: "heal",
    amount: 25,
  },
};
