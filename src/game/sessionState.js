import { getMaxHealth, getWillBonuses } from "../data/characteristics.js";
import {
  createBattle,
  resumeBattle,
  resolvePlayerAction,
  resolveEnemyAttack,
} from "../data/combat.js";
import { getCombatProfile } from "../data/combatProfiles.js";
import { equipInventoryItem, getEquipmentCombatBonuses, unequipItem } from "../data/equipment.js";
import { mergeInventoryItems, rollWildBoarLoot } from "../data/loot.js";
import { getAvailableCharacteristicPoints, getSkillProgression } from "../data/progression.js";
import { increaseWeaponMastery, normalizeSkillMastery } from "../data/skills.js";
import { getMaxStamina, normalizeCurrentStamina } from "../data/stamina.js";
import { resolveTravelEncounter } from "../data/travelEncounters.js";
import {
  FLOOR_MAP_VERSION,
  START_NODE_ID,
  CITY_NODE_ID,
  locationFromNode,
} from "../data/worldNavigation.js";

// The session holds only base stats. Equipment bonuses and UI values are derived.
export function deriveSession(state) {
  const { stats, equipment, skillMastery } = state;
  const progression = getSkillProgression(skillMastery);
  const level = progression.level;
  const maxHealth = getMaxHealth(stats);
  const maxStamina = getMaxStamina(stats);
  const characteristicPoints = getAvailableCharacteristicPoints(level, stats);
  const equipmentBonuses = getEquipmentCombatBonuses(equipment);
  const combatStats = {
    ...stats,
    attack: Math.max(0, Number(stats.attack) || 0) + equipmentBonuses.attack,
    defense: Math.max(0, Number(stats.defense) || 0) + equipmentBonuses.defense,
  };
  return {
    progression,
    level,
    maxHealth,
    maxStamina,
    characteristicPoints,
    willBonuses: getWillBonuses(stats),
    combatProfile: getCombatProfile(state.classId, equipment),
    combatStats,
    activeCharacter: { ...state, characteristicPoints, maxStamina, stats: combatStats },
  };
}

export function createSession(character, now = Date.now()) {
  const stats = { ...character.stats };
  const skillMastery = normalizeSkillMastery(character.skillMastery);
  const maxHealth = getMaxHealth(stats);
  const maxStamina = getMaxStamina(stats);
  const location =
    character.worldState?.floorMapVersion === FLOOR_MAP_VERSION && character.location?.nodeId
      ? locationFromNode(character.location.nodeId)
      : locationFromNode(START_NODE_ID);
  return {
    ...character,
    stats,
    skillMastery,
    equipment: { ...character.equipment },
    inventory: Array.isArray(character.inventory) ? [...character.inventory] : [],
    coins: Math.max(0, Math.floor(Number(character.coins) || 0)),
    lastLoot: character.lastLoot ?? null,
    characteristicPoints: getAvailableCharacteristicPoints(
      getSkillProgression(skillMastery).level,
      stats,
    ),
    currentHealth: Math.min(maxHealth, Math.max(0, character.currentHealth ?? maxHealth)),
    maxStamina,
    currentStamina: normalizeCurrentStamina(character.currentStamina, maxStamina),
    activeEncounter: character.activeEncounter
      ? resumeBattle(
          resolveTravelEncounter(character.activeEncounter),
          character.currentHealth ?? maxHealth,
          now,
        )
      : null,
    location,
    worldState: { ...(character.worldState ?? {}), floorMapVersion: FLOOR_MAP_VERSION },
  };
}

// Return patches (or null for a no-op); no React, timers or storage side effects.
export function changeCharacteristic(state, key, delta) {
  const { stats, currentHealth, currentStamina } = state;
  const { level, characteristicPoints } = deriveSession(state);
  const currentValue = Math.max(0, Math.floor(Number(stats[key]) || 0));
  if (delta > 0 && characteristicPoints <= 0) return null;
  if (delta < 0 && currentValue <= 0) return null;
  const nextValue = Math.max(0, currentValue + delta);
  if (nextValue === currentValue) return null;
  const nextStats = { ...stats, [key]: nextValue };
  const maxStamina = getMaxStamina(nextStats);
  return {
    stats: nextStats,
    characteristicPoints: getAvailableCharacteristicPoints(level, nextStats),
    currentHealth: Math.min(getMaxHealth(nextStats), currentHealth),
    maxStamina,
    currentStamina: normalizeCurrentStamina(currentStamina, maxStamina),
  };
}

export function changeEquipment(state, itemId, remove = false) {
  const { equipment, inventory, skillMastery } = state;
  const result = remove
    ? unequipItem(equipment, inventory, itemId)
    : equipInventoryItem(equipment, inventory, itemId, skillMastery);
  return result.changed ? { equipment: result.equipment, inventory: result.inventory } : null;
}

export function withBattleReward(current, changes, random = Math.random) {
  if (!changes) return null;
  const nextEncounter = changes.activeEncounter;
  if (
    nextEncounter?.status !== "victory" ||
    nextEncounter.rewardGranted ||
    nextEncounter.id !== "wild-boar"
  )
    return changes;
  const loot = rollWildBoarLoot(random);
  const nextInventory = mergeInventoryItems(current.inventory, loot.items);
  const nextCoins = Math.max(0, Math.floor(Number(current.coins) || 0)) + loot.coins;
  const lootRecord = {
    enemyId: nextEncounter.id,
    enemyName: nextEncounter.name,
    coins: loot.coins,
    items: loot.items,
  };
  return {
    ...changes,
    activeEncounter: { ...nextEncounter, rewardGranted: true, reward: lootRecord },
    inventory: nextInventory,
    coins: nextCoins,
    lastLoot: lootRecord,
  };
}

export function playerAction(state, action, now = Date.now(), random = Math.random) {
  const { combatStats, combatProfile } = deriveSession(state);
  const current = { ...state, stats: combatStats };
  const result = resolvePlayerAction(current, action, now);
  if (!result.accepted) return result;
  let changes = result.changes;
  let unlockedSkill = null;
  if (action.skill) {
    const masteryKey = combatProfile.masteryKey;
    const previousMastery = masteryKey ? (current.skillMastery[masteryKey] ?? 0) : 0;
    const nextSkillMastery = masteryKey
      ? increaseWeaponMastery(current.skillMastery, masteryKey)
      : current.skillMastery;
    const nextMastery = masteryKey ? (nextSkillMastery[masteryKey] ?? previousMastery) : 0;
    unlockedSkill =
      (combatProfile.skills ?? []).find(
        (candidate) =>
          (candidate.masteryRequired ?? 0) > previousMastery &&
          (candidate.masteryRequired ?? 0) <= nextMastery,
      ) ?? null;
    changes = {
      ...changes,
      skillMastery: nextSkillMastery,
      characteristicPoints: getAvailableCharacteristicPoints(
        getSkillProgression(nextSkillMastery).level,
        state.stats,
      ),
    };
  }
  return { ...result, changes: withBattleReward(state, changes, random), unlockedSkill };
}

export function enemyTick(state, now = Date.now(), random = Math.random) {
  return withBattleReward(
    state,
    resolveEnemyAttack({ ...state, stats: deriveSession(state).combatStats }, now),
    random,
  );
}

export function regenerateHealth(state) {
  const { maxHealth, willBonuses } = deriveSession(state);
  if (
    state.currentHealth <= 0 ||
    state.activeEncounter?.status === "defeat" ||
    willBonuses.regenerationPerTick <= 0
  )
    return null;
  const currentHealth = Math.min(maxHealth, state.currentHealth + willBonuses.regenerationPerTick);
  return currentHealth === state.currentHealth ? null : { currentHealth };
}

export function finishBattle(state) {
  if (!state.activeEncounter || state.activeEncounter.status === "active") return null;
  const defeated = state.activeEncounter.status === "defeat";
  const { maxHealth, maxStamina } = deriveSession(state);
  return {
    activeEncounter: null,
    location: defeated
      ? locationFromNode(CITY_NODE_ID)
      : locationFromNode(state.activeEncounter.destinationNodeId ?? state.location.nodeId),
    ...(defeated ? { currentHealth: maxHealth, currentStamina: maxStamina } : {}),
  };
}

export function rest(state) {
  const maxStamina = getMaxStamina(state.stats);
  return state.activeEncounter || state.currentStamina >= maxStamina
    ? null
    : { currentStamina: maxStamina };
}

export function travel(state, nodeId) {
  if (state.activeEncounter) return null;
  return {
    location: locationFromNode(nodeId),
    worldState: { ...state.worldState, floorMapVersion: FLOOR_MAP_VERSION },
  };
}

export function startEncounter(state, encounter, now = Date.now()) {
  return state.activeEncounter
    ? null
    : { activeEncounter: createBattle(resolveTravelEncounter(encounter), now) };
}

export function flee(state) {
  return state.activeEncounter?.status === "active" ? { activeEncounter: null } : null;
}

export function openChest(state, chestId) {
  const openedChests = state.worldState.openedChests ?? [];
  if (openedChests.includes(chestId)) return null;
  return {
    worldState: {
      ...state.worldState,
      floorMapVersion: FLOOR_MAP_VERSION,
      openedChests: [...openedChests, chestId],
    },
  };
}
