import { ONE_HANDED_SWORD_SKILLS } from "./weapons/oneHandedSwordSkillsConfig.js";
export { ONE_HANDED_SWORD_SKILLS } from "./weapons/oneHandedSwordSkillsConfig.js";

function normalizeMasteryValue(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? Math.max(0, Math.floor(numeric)) : 0;
}

export function isOneHandedSwordSkillUnlocked(skill, mastery = 0) {
  return normalizeMasteryValue(mastery) >= normalizeMasteryValue(skill?.masteryRequired);
}

export function getUnlockedOneHandedSwordSkills(mastery = 0) {
  return ONE_HANDED_SWORD_SKILLS.filter((skill) => isOneHandedSwordSkillUnlocked(skill, mastery));
}

export function getNextOneHandedSwordSkillUnlock(mastery = 0) {
  return ONE_HANDED_SWORD_SKILLS.find((skill) => !isOneHandedSwordSkillUnlocked(skill, mastery));
}

export function findOneHandedSwordSkill(sequence) {
  return ONE_HANDED_SWORD_SKILLS.find(
    (skill) =>
      skill.combo.length === sequence.length &&
      skill.combo.every((direction, index) => direction === sequence[index]),
  );
}
