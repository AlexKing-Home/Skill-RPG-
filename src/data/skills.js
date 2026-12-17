import {
  MASTERY_MAX,
  MASTERY_GAIN_PER_ACTIVATION,
  WEAPON_MASTERY_TYPES,
} from "./weapons/skillsConfig.js";
export {
  MASTERY_MAX,
  MASTERY_GAIN_PER_ACTIVATION,
  WEAPON_MASTERY_TYPES,
} from "./weapons/skillsConfig.js";

export function normalizeMastery(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.min(MASTERY_MAX, Math.max(0, Math.floor(numeric)));
}

export function createEmptySkillMastery() {
  return Object.fromEntries(WEAPON_MASTERY_TYPES.map(({ key }) => [key, 0]));
}

export function normalizeSkillMastery(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  return Object.fromEntries(
    WEAPON_MASTERY_TYPES.map(({ key }) => [key, normalizeMastery(source[key])]),
  );
}

export function increaseWeaponMastery(
  skillMastery,
  weaponKey,
  amount = MASTERY_GAIN_PER_ACTIVATION,
) {
  const normalized = normalizeSkillMastery(skillMastery);
  if (!Object.hasOwn(normalized, weaponKey)) return normalized;

  const gain = Math.max(0, Math.floor(Number(amount) || 0));
  return {
    ...normalized,
    [weaponKey]: normalizeMastery(normalized[weaponKey] + gain),
  };
}

export function isWeaponMasteryUnlocked(weapon, skillMastery = {}) {
  if (!weapon.unlock) return true;

  const normalized = normalizeSkillMastery(skillMastery);
  return normalizeMastery(normalized[weapon.unlock.key]) >= weapon.unlock.mastery;
}

export function getVisibleWeaponMasteryTypes(skillMastery = {}) {
  const normalized = normalizeSkillMastery(skillMastery);
  return WEAPON_MASTERY_TYPES.filter((weapon) => isWeaponMasteryUnlocked(weapon, normalized));
}

export function getMasteryProgress(value) {
  const current = normalizeMastery(value);
  return {
    current,
    max: MASTERY_MAX,
    percent: (current / MASTERY_MAX) * 100,
  };
}
