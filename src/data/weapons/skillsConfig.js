export const MASTERY_MAX = 1000;
export const MASTERY_GAIN_PER_ACTIVATION = 1;

export const WEAPON_MASTERY_TYPES = [
  { key: "oneHanded", label: "Одноручный меч" },
  { key: "twoHanded", label: "Двуручный меч" },
  { key: "rapier", label: "Рапира" },
  { key: "katana", label: "Катана" },
  { key: "spear", label: "Копьё" },
  { key: "dagger", label: "Кинжал" },
  { key: "bow", label: "Лук" },
  {
    key: "dualWield",
    label: "Два меча",
    unlock: { key: "oneHanded", mastery: MASTERY_MAX },
  },
];
