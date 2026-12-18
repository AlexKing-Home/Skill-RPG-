import { createStarterKit } from "./starterKit.js";

const descriptions = {
  swordsman: "Универсальный боец с балансом атаки и защиты. Осваивает приёмы одноручного меча.",
  spearman: "Боец с копьём. Его оружейные приёмы включают выпады и спиральные комбинации.",
  assassin: "Высокая базовая атака ценой меньшего здоровья и защиты. Начинает с кинжала.",
  katana: "Клинок и точные комбинации. Осваивает особые оружейные приёмы катаны.",
  rapier: "Дуэлянт с рапирой. Осваивает линейные и косые выпады, уколы и серии ударов.",
};

export function getCreationClassInfo(skin) {
  const kit = createStarterKit(skin.classId);
  return {
    description: descriptions[skin.classId] ?? "",
    stats: [
      { key: "attack", label: "Атака", value: skin.stats.attack },
      { key: "defense", label: "Защита", value: skin.stats.defense },
      { key: "health", label: "Здоровье", value: skin.stats.health },
    ],
    weapon: kit.equipment.weapon1,
    previewItems: [kit.equipment.weapon1, kit.equipment.chest, ...kit.inventory],
    remainingItems: [kit.equipment.gloves, kit.equipment.boots],
    coins: kit.coins,
  };
}
