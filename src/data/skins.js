import {
  femaleArcher,
  maleKatana,
  maleRapier,
  femaleKatana,
  femaleRapier,
  femaleAssassin,
  femaleSpearman,
  femaleSwordsman,
  maleArcher,
  maleAssassin,
  maleSpearman,
  maleSwordsman,
} from "./assets.js";
import { createEmptyCharacteristics, STARTING_CHARACTERISTIC_POINTS } from "./characteristics.js";
import { createStarterKit } from "./starterKit.js";
import { createEmptySkillMastery } from "./skills.js";
import { BASE_STAMINA } from "./stamina.js";

const classDefinitions = {
  swordsman: {
    maleName: "Мечник",
    femaleName: "Мечница",
    stats: {
      health: 120,
      attack: 14,
      defense: 12,
      ...createEmptyCharacteristics(),
    },
  },
  spearman: {
    maleName: "Копейщик",
    femaleName: "Копейщица",
    stats: {
      health: 110,
      attack: 13,
      defense: 10,
      ...createEmptyCharacteristics(),
    },
  },
  assassin: {
    maleName: "Убийца",
    femaleName: "Убийца",
    stats: {
      health: 90,
      attack: 16,
      defense: 7,
      ...createEmptyCharacteristics(),
    },
  },
  katana: {
    maleName: "Мастер катаны",
    femaleName: "Мастерица катаны",
    stats: { health: 120, attack: 14, defense: 12, ...createEmptyCharacteristics() },
  },
  rapier: {
    maleName: "Фехтовальщик",
    femaleName: "Фехтовальщица",
    stats: { health: 120, attack: 14, defense: 12, ...createEmptyCharacteristics() },
  },
  archer: {
    maleName: "Лучник",
    femaleName: "Лучница",
    stats: {
      health: 95,
      attack: 14,
      defense: 8,
      ...createEmptyCharacteristics(),
    },
  },
};

const images = {
  "male-swordsman": maleSwordsman,
  "male-spearman": maleSpearman,
  "male-assassin": maleAssassin,
  "male-archer": maleArcher,
  "male-katana": maleKatana,
  "male-rapier": maleRapier,
  "female-katana": femaleKatana,
  "female-rapier": femaleRapier,
  "female-swordsman": femaleSwordsman,
  "female-spearman": femaleSpearman,
  "female-assassin": femaleAssassin,
  "female-archer": femaleArcher,
};

const classOrder = ["swordsman", "spearman", "assassin", "katana", "rapier", "archer"];
const creationClassOrder = ["swordsman", "spearman", "assassin", "katana", "rapier"];

export const skins = ["male", "female"].flatMap((gender) =>
  classOrder.map((classId) => {
    const definition = classDefinitions[classId];
    const id = `${gender}-${classId}`;
    return {
      id,
      gender,
      classId,
      name: gender === "male" ? definition.maleName : definition.femaleName,
      image: images[id],
      stats: { ...definition.stats },
    };
  }),
);

export function getSkinsByGender(gender) {
  return creationClassOrder
    .map((classId) => skins.find((skin) => skin.gender === gender && skin.classId === classId))
    .filter(Boolean);
}

export function getDefaultStatsForClass(classId) {
  const definition = classDefinitions[classId] ?? classDefinitions.swordsman;
  return { ...definition.stats };
}

export function createCharacter(nickname, skin) {
  const starterKit = createStarterKit(skin.classId);

  return {
    version: 7,
    nickname,
    gender: skin.gender,
    classId: skin.classId,
    skinId: skin.id,
    skinName: skin.name,
    skinImage: skin.image,
    experience: 0,
    skillMastery: createEmptySkillMastery(),
    characteristicPoints: STARTING_CHARACTERISTIC_POINTS,
    currentHealth: skin.stats.health,
    maxStamina: BASE_STAMINA,
    currentStamina: BASE_STAMINA,
    stats: { ...skin.stats },
    equipment: starterKit.equipment,
    inventory: starterKit.inventory,
    coins: starterKit.coins,
    location: {
      worldName: "Текущая местность",
      areaName: "Текущая локация",
      x: 50,
      y: 50,
    },
    createdAt: new Date().toISOString(),
  };
}
