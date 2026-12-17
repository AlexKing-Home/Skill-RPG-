import {
  COMBO_TEMPLATES,
  TWO_HANDED_SWORD_SKILLS_DEFINITIONS,
  RAPIER_SKILLS_DEFINITIONS,
  KATANA_SKILLS_DEFINITIONS,
  SPEAR_SKILLS_DEFINITIONS,
  DAGGER_SKILLS_DEFINITIONS,
  DUAL_WIELD_SKILLS_DEFINITIONS,
  BOW_SKILLS_DEFINITIONS,
} from "./weapons/weaponTechniqueConfig.js";

function getMasteryRequirement(index, count) {
  if (index < 2 || count <= 2) return 0;
  if (index === count - 1) return 1000;

  const progress = (index - 1) / (count - 2);
  return Math.round((progress * 1000) / 25) * 25;
}

function getStaminaCost(index, count) {
  if (index < 2 || count <= 2) return 1;

  const progress = (index - 1) / (count - 2);
  return Math.max(2, Math.min(6, Math.round(2 + progress * 4)));
}

function createTechniqueList(definitions) {
  return definitions.map(([id, name, originalName], index) => ({
    id,
    name,
    originalName,
    description: `Оружейный приём «${name}».`,
    combo: COMBO_TEMPLATES[index],
    staminaCost: getStaminaCost(index, definitions.length),
    masteryRequired: getMasteryRequirement(index, definitions.length),
  }));
}

export function findSkillInList(skills, sequence) {
  return skills.find(
    (skill) =>
      skill.combo.length === sequence.length &&
      skill.combo.every((direction, index) => direction === sequence[index]),
  );
}

export const TWO_HANDED_SWORD_SKILLS = createTechniqueList(TWO_HANDED_SWORD_SKILLS_DEFINITIONS);
export const RAPIER_SKILLS = createTechniqueList(RAPIER_SKILLS_DEFINITIONS);
export const KATANA_SKILLS = createTechniqueList(KATANA_SKILLS_DEFINITIONS);
export const SPEAR_SKILLS = createTechniqueList(SPEAR_SKILLS_DEFINITIONS);
export const DAGGER_SKILLS = createTechniqueList(DAGGER_SKILLS_DEFINITIONS);
export const DUAL_WIELD_SKILLS = createTechniqueList(DUAL_WIELD_SKILLS_DEFINITIONS);
export const BOW_SKILLS = createTechniqueList(BOW_SKILLS_DEFINITIONS);
