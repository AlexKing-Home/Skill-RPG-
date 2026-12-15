import {
  CHARACTERISTIC_KEYS,
  getMaxHealth,
  getSpentCharacteristicPoints,
  createEmptyCharacteristics,
  normalizeCharacteristicPoints,
  STARTING_CHARACTERISTIC_POINTS,
} from "../data/characteristics.js";
import { createEmptyEquipment, EQUIPMENT_SLOTS } from "../data/equipment.js";
import {
  getAvailableCharacteristicPoints,
  getCharacteristicPointBudget,
  getLevelFromSkillMastery,
} from "../data/progression.js";
import { normalizeSkillMastery, WEAPON_MASTERY_TYPES } from "../data/skills.js";
import { getDefaultStatsForClass, skins } from "../data/skins.js";
import { getMaxStamina, normalizeCurrentStamina } from "../data/stamina.js";
import { createStarterKit } from "../data/starterKit.js";
import {
  getTravelNode,
  FLOOR_MAP_VERSION,
  locationFromNode,
  START_NODE_ID,
} from "../data/worldNavigation.js";
import { resumeBattle } from "../data/combat.js";
import { wildBoarEncounter } from "../data/travelEncounters.js";

export const SAVE_KEY = "skill-rpg.save.v1";
export const BACKUP_KEY = "skill-rpg.save.backup.v1";
export const MAX_SAVE_LENGTH = 1_000_000;
const EXPORT_FORMAT = "skill-rpg-save";
const CURRENT_CHARACTER_VERSION = 7;
const CHARACTERISTICS_POINT_POOL_VERSION = 7;

export function normalizeCharacter(character) {
  if (!isRecord(character)) return null;

  const { level: _legacyLevel, ...rest } = character;
  const skin = skins.find((candidate) => candidate.id === rest.skinId);
  const rawExperience = Number(rest.experience);
  const experience = Number.isFinite(rawExperience) ? Math.max(0, Math.floor(rawExperience)) : 0;
  const skillMastery = normalizeSkillMastery(rest.skillMastery);
  const rawVersion = Number(rest.version);
  const sourceVersion = Number.isFinite(rawVersion) ? Math.floor(rawVersion) : 1;
  const version = Math.max(CURRENT_CHARACTER_VERSION, sourceVersion);
  const defaults = getDefaultStatsForClass(skin?.classId ?? rest.classId);
  const existingStats = rest.stats ?? {};
  const usesPointPool = sourceVersion >= CHARACTERISTICS_POINT_POOL_VERSION;
  const characteristics = usesPointPool
    ? normalizeCharacteristicPoints(existingStats)
    : createEmptyCharacteristics();
  const stats = {
    ...defaults,
    ...existingStats,
    ...characteristics,
  };
  for (const key of ["health", "attack", "defense"]) {
    const value = Number(stats[key]);
    stats[key] = Number.isFinite(value) && value >= 0 ? value : defaults[key];
  }
  const level = getLevelFromSkillMastery(skillMastery);
  const characteristicPoints = usesPointPool
    ? getAvailableCharacteristicPoints(level, stats)
    : STARTING_CHARACTERISTIC_POINTS;
  const maxStamina = getMaxStamina(stats);
  const currentStamina = normalizeCurrentStamina(rest.currentStamina, maxStamina);
  const legacyKit =
    !Object.hasOwn(rest, "inventory") &&
    !Object.hasOwn(rest, "coins") &&
    !Object.values(rest.equipment ?? {}).some(Boolean)
      ? createStarterKit(skin?.classId ?? rest.classId)
      : null;
  const equipment = legacyKit?.equipment ?? {
    ...createEmptyEquipment(),
    ...(rest.equipment ?? {}),
  };
  const inventory = legacyKit?.inventory ?? (Array.isArray(rest.inventory) ? rest.inventory : []);
  const rawCoins = Number(rest.coins);
  const coins =
    legacyKit?.coins ?? (Number.isFinite(rawCoins) ? Math.max(0, Math.floor(rawCoins)) : 0);

  return {
    ...rest,
    ...(skin
      ? { classId: skin.classId, gender: skin.gender, skinName: skin.name, skinImage: skin.image }
      : {}),
    version,
    experience,
    skillMastery,
    characteristicPoints,
    maxStamina,
    currentStamina,
    currentHealth: Math.min(
      getMaxHealth(stats),
      Math.max(0, rest.currentHealth ?? getMaxHealth(stats)),
    ),
    equipment,
    inventory,
    coins,
    stats,
  };
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonnegative(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= Number.MAX_SAFE_INTEGER
  );
}

function optionalNumber(value) {
  return value === undefined || nonnegative(value);
}

function optionalText(value) {
  return value === undefined || typeof value === "string";
}

function validNumberRecord(value) {
  return isRecord(value) && Object.values(value).every(nonnegative);
}

function validRange(value, key) {
  return (
    value === undefined ||
    (isRecord(value) &&
      nonnegative(value[key]) &&
      nonnegative(value.max) &&
      value[key] <= value.max)
  );
}

function validItem(item) {
  return (
    isRecord(item) &&
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.name === "string" &&
    item.name.length > 0 &&
    ["weapon", "armor", "material", "consumable"].includes(item.category) &&
    ["rarity", "rarityLabel", "typeLabel", "weaponType", "slot"].every((key) =>
      optionalText(item[key]),
    ) &&
    (item.specialEffect == null || typeof item.specialEffect === "string") &&
    (item.stackable === undefined || typeof item.stackable === "boolean") &&
    optionalNumber(item.level) &&
    (item.effect === undefined ||
      (isRecord(item.effect) &&
        typeof item.effect.type === "string" &&
        nonnegative(item.effect.amount))) &&
    (item.bonusStats === undefined || validNumberRecord(item.bonusStats)) &&
    validRange(item.durability, "current") &&
    validRange(item.enhancement, "level") &&
    (!["weapon", "armor"].includes(item.category) ||
      EQUIPMENT_SLOTS.some(({ id }) => id === item.slot)) &&
    optionalNumber(item.quantity) &&
    (item.quantity === undefined || (Number.isSafeInteger(item.quantity) && item.quantity > 0)) &&
    (item.baseStats === undefined ||
      (isRecord(item.baseStats) && Object.values(item.baseStats).every(nonnegative))) &&
    (item.requirements === undefined ||
      (isRecord(item.requirements) &&
        optionalNumber(item.requirements.heroLevel) &&
        (item.requirements.mastery === undefined ||
          (isRecord(item.requirements.mastery) &&
            typeof item.requirements.mastery.key === "string" &&
            nonnegative(item.requirements.mastery.value)))))
  );
}

function validReward(reward) {
  return (
    isRecord(reward) &&
    typeof reward.enemyId === "string" &&
    typeof reward.enemyName === "string" &&
    nonnegative(reward.coins) &&
    Array.isArray(reward.items) &&
    reward.items.every(validItem)
  );
}

function validEncounter(encounter, modern) {
  if (encounter == null) return true;
  return (
    isRecord(encounter) &&
    encounter.id === wildBoarEncounter.id &&
    optionalText(encounter.name) &&
    optionalText(encounter.kind) &&
    (encounter.destinationNodeId === undefined ||
      (typeof encounter.destinationNodeId === "string" &&
        Boolean(getTravelNode(encounter.destinationNodeId)))) &&
    optionalNumber(encounter.nextAttackAt) &&
    (encounter.guard == null ||
      (isRecord(encounter.guard) &&
        (encounter.guard.type === "block" ||
          (encounter.guard.type === "parry" && nonnegative(encounter.guard.expiresAt))))) &&
    (!modern ||
      (typeof encounter.name === "string" &&
        nonnegative(encounter.currentHealth) &&
        nonnegative(encounter.maxHealth) &&
        encounter.currentHealth <= encounter.maxHealth &&
        ["active", "victory", "defeat"].includes(encounter.status) &&
        nonnegative(encounter.nextAttackAt) &&
        Object.hasOwn(encounter, "guard") &&
        Array.isArray(encounter.log))) &&
    optionalNumber(encounter.currentHealth) &&
    optionalNumber(encounter.maxHealth) &&
    (encounter.maxHealth === undefined || encounter.maxHealth > 0) &&
    (encounter.status === undefined ||
      ["active", "victory", "defeat"].includes(encounter.status)) &&
    optionalNumber(encounter.attack) &&
    optionalNumber(encounter.defense) &&
    (encounter.rewardGranted === undefined || typeof encounter.rewardGranted === "boolean") &&
    (encounter.reward == null || validReward(encounter.reward)) &&
    (encounter.log === undefined ||
      (Array.isArray(encounter.log) && encounter.log.every((line) => typeof line === "string")))
  );
}

// Missing legacy fields can be migrated, but malformed present fields must not
// silently turn into a new character or overwrite a known-good backup.
export function validateCharacter(character) {
  if (!isRecord(character)) return { status: "corrupt" };
  const version = character.version ?? 1;
  if (Number.isSafeInteger(version) && version > CURRENT_CHARACTER_VERSION)
    return { status: "unsupported" };
  if (
    !Number.isSafeInteger(version) ||
    version < 1 ||
    typeof character.nickname !== "string" ||
    character.nickname.trim().length < 2 ||
    character.nickname.length > 20 ||
    !skins.some(
      (skin) =>
        skin.id === character.skinId &&
        (character.classId === undefined || character.classId === skin.classId),
    ) ||
    !isRecord(character.stats)
  )
    return { status: "corrupt" };

  const {
    stats,
    skillMastery,
    inventory,
    equipment,
    worldState,
    location,
    activeEncounter,
    lastLoot,
  } = character;
  const modern = version >= CHARACTERISTICS_POINT_POOL_VERSION;
  // v7 was already writing these fields. Missing keys in a v7 save are damage,
  // not an invitation to fill in defaults (which is only for earlier versions).
  if (
    modern &&
    (![...CHARACTERISTIC_KEYS, "health", "attack", "defense"].every((key) =>
      nonnegative(stats[key]),
    ) ||
      !isRecord(skillMastery) ||
      !WEAPON_MASTERY_TYPES.every(({ key }) => Object.hasOwn(skillMastery, key)) ||
      !Array.isArray(inventory) ||
      !isRecord(equipment) ||
      !EQUIPMENT_SLOTS.every(({ id }) => Object.hasOwn(equipment, id)) ||
      !["experience", "coins", "currentHealth", "currentStamina"].every((key) =>
        nonnegative(character[key]),
      ) ||
      !isRecord(location) ||
      !Number.isSafeInteger(character.coins) ||
      !CHARACTERISTIC_KEYS.every((key) => Number.isSafeInteger(stats[key])) ||
      (location.nodeId !== undefined &&
        (!isRecord(worldState) || !Number.isSafeInteger(worldState.floorMapVersion))))
  )
    return { status: "corrupt" };
  if (
    ![...CHARACTERISTIC_KEYS, "health", "attack", "defense"].every((key) =>
      optionalNumber(stats[key]),
    ) ||
    stats.health === 0 ||
    (skillMastery !== undefined &&
      (!isRecord(skillMastery) ||
        !Object.values(skillMastery).every(
          (value) => Number.isSafeInteger(value) && value >= 0 && value <= 1000,
        ))) ||
    (version >= 7 &&
      getSpentCharacteristicPoints(stats) >
        getCharacteristicPointBudget(getLevelFromSkillMastery(skillMastery))) ||
    ![
      "experience",
      "coins",
      "currentHealth",
      "currentStamina",
      "maxStamina",
      "characteristicPoints",
    ].every((key) => optionalNumber(character[key])) ||
    (inventory !== undefined && (!Array.isArray(inventory) || !inventory.every(validItem))) ||
    (equipment !== undefined &&
      (!isRecord(equipment) ||
        !Object.entries(equipment).every(
          ([slot, item]) =>
            EQUIPMENT_SLOTS.some(({ id }) => id === slot) &&
            (item === null ||
              (validItem(item) &&
                ["weapon", "armor"].includes(item.category) &&
                item.slot === slot)),
        ))) ||
    (worldState !== undefined &&
      (!isRecord(worldState) ||
        (worldState.openedChests !== undefined &&
          (!Array.isArray(worldState.openedChests) ||
            !worldState.openedChests.every((id) => typeof id === "string"))))) ||
    (location !== undefined &&
      (!isRecord(location) ||
        !["worldName", "areaName", "nodeId"].every((key) => optionalText(location[key])) ||
        !["x", "y"].every((key) => optionalNumber(location[key])) ||
        (worldState?.floorMapVersion === FLOOR_MAP_VERSION && !getTravelNode(location.nodeId)))) ||
    !validEncounter(activeEncounter, modern) ||
    (lastLoot != null && !validReward(lastLoot))
  )
    return { status: "corrupt" };

  const normalized = normalizeCharacter(character);
  if (normalized.activeEncounter) {
    const encounter = {
      ...wildBoarEncounter,
      ...normalized.activeEncounter,
      image: wildBoarEncounter.image,
    };
    normalized.activeEncounter = modern
      ? encounter
      : resumeBattle(encounter, normalized.currentHealth);
  }
  if (
    !modern &&
    (!normalized.location ||
      (normalized.location.nodeId !== undefined &&
        !Number.isSafeInteger(normalized.worldState?.floorMapVersion)))
  ) {
    normalized.location = locationFromNode(START_NODE_ID);
    normalized.worldState = { ...normalized.worldState, floorMapVersion: FLOOR_MAP_VERSION };
  }
  return { status: "ok", character: normalized };
}

function decode(raw) {
  if (raw == null) return { status: "missing" };
  if (typeof raw !== "string" || raw.length > MAX_SAVE_LENGTH) return { status: "corrupt" };
  try {
    return validateCharacter(JSON.parse(raw));
  } catch {
    return { status: "corrupt" };
  }
}

function serializeCharacter(character) {
  const portable = { ...character };
  delete portable.skinImage;
  if (portable.activeEncounter) {
    portable.activeEncounter = { ...portable.activeEncounter };
    delete portable.activeEncounter.image;
  }
  return JSON.stringify(portable);
}

// Exact stored values act as optimistic concurrency tokens, not timestamps.
// App operations also use an exclusive Web Lock when the platform supports it.
function readRevision(storage) {
  return { primary: storage.getItem(SAVE_KEY), backup: storage.getItem(BACKUP_KEY) };
}

function matchesRevision(actual, expected) {
  return (
    expected === undefined ||
    (expected !== null && actual.primary === expected.primary && actual.backup === expected.backup)
  );
}

export async function withSaveLock(operation) {
  try {
    if (globalThis.navigator?.locks?.request)
      return await globalThis.navigator.locks.request("skill-rpg-save", operation);
    return operation();
  } catch {
    return { ok: false, status: "unavailable", reason: "unavailable", hasBackup: false };
  }
}

export function loadSave() {
  try {
    const storage = globalThis.localStorage;
    const revision = readRevision(storage);
    const primary = decode(revision.primary);
    const backupRaw = revision.backup;
    const backup = decode(backupRaw);
    const hasBackup = backup.status === "ok";
    if (primary.status === "ok") {
      if (hasBackup || backup.status === "unsupported") return { ...primary, hasBackup, revision };
      try {
        const raw = serializeCharacter(primary.character);
        storage.setItem(BACKUP_KEY, raw);
        return { ...primary, hasBackup: true, revision: { ...revision, backup: raw } };
      } catch {
        return { ...primary, hasBackup: false, backupFailed: true, revision };
      }
    }
    // Never downgrade a save produced by a newer game.
    if (primary.status === "unsupported" || backup.status === "unsupported")
      return { status: "unsupported", hasBackup, revision };
    if (hasBackup) {
      let repairFailed = false;
      try {
        storage.setItem(SAVE_KEY, backupRaw);
      } catch {
        repairFailed = true;
      }
      return {
        status: "recovered",
        character: backup.character,
        hasBackup,
        repairFailed,
        revision: repairFailed ? revision : { ...revision, primary: backupRaw },
      };
    }
    return {
      status: primary.status === "missing" && backup.status === "missing" ? "missing" : "corrupt",
      hasBackup,
      revision,
    };
  } catch {
    return { status: "unavailable", hasBackup: false };
  }
}

export function saveCharacter(character, expectedRevision) {
  try {
    const result = validateCharacter(character);
    if (result.status !== "ok") return { ok: false, reason: result.status };
    const raw = serializeCharacter(result.character);
    if (raw.length > MAX_SAVE_LENGTH) return { ok: false, reason: "size" };
    const storage = globalThis.localStorage;
    const revision = readRevision(storage);
    if (!matchesRevision(revision, expectedRevision)) return { ok: false, reason: "conflict" };
    const previousRaw = revision.primary;
    const previous = decode(previousRaw);
    const backup = decode(revision.backup);
    if (previous.status === "unsupported") return { ok: false, reason: "unsupported" };
    if (backup.status === "unsupported") return { ok: false, reason: "unsupported" };
    // Rotate the last verified primary before replacing it. A corrupt primary
    // must never replace a valid backup. First save creates both copies.
    let nextBackup = revision.backup;
    try {
      if (
        previous.status === "ok" &&
        (raw !== serializeCharacter(previous.character) || backup.status !== "ok")
      ) {
        storage.setItem(BACKUP_KEY, previousRaw);
        nextBackup = previousRaw;
      } else if (previous.status !== "ok" && backup.status !== "ok") {
        storage.setItem(BACKUP_KEY, raw);
        nextBackup = raw;
      }
      if (raw !== previousRaw) storage.setItem(SAVE_KEY, raw);
    } catch {
      return {
        ok: false,
        reason: "unavailable",
        revision: { primary: previousRaw, backup: nextBackup },
      };
    }
    return {
      ok: true,
      character: result.character,
      revision: { primary: raw, backup: nextBackup },
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function loadCharacter() {
  return loadSave().character ?? null;
}

export function restoreBackup(expectedRevision) {
  try {
    const storage = globalThis.localStorage;
    const revision = readRevision(storage);
    if (!matchesRevision(revision, expectedRevision)) return { ok: false, reason: "conflict" };
    const primary = decode(revision.primary);
    const backup = decode(revision.backup);
    if (primary.status === "unsupported" || backup.status === "unsupported")
      return { ok: false, reason: "unsupported" };
    if (backup.status !== "ok") return { ok: false, reason: backup.status };
    // Restore the source before touching it. If writing the primary fails,
    // the original backup is still available and the user can retry.
    storage.setItem(SAVE_KEY, revision.backup);
    if (primary.status === "ok" && revision.primary !== revision.backup) {
      try {
        storage.setItem(BACKUP_KEY, revision.primary);
      } catch {
        // Restore failed to swap: roll back the primary if possible.
        try {
          storage.setItem(SAVE_KEY, revision.primary);
          return { ok: false, reason: "unavailable" };
        } catch {
          // The requested backup was restored, but undo is unavailable.
          return { ok: true, character: backup.character, backupFailed: true };
        }
      }
    }
    return { ok: true, character: backup.character };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function exportProgress(character) {
  const checked = validateCharacter(character);
  if (checked.status !== "ok") return null;
  const portable = { ...checked.character };
  delete portable.skinImage;
  if (portable.activeEncounter) {
    portable.activeEncounter = { ...portable.activeEncounter };
    delete portable.activeEncounter.image;
  }
  const text = JSON.stringify({ format: EXPORT_FORMAT, exportVersion: 1, character: portable });
  return text.length <= MAX_SAVE_LENGTH ? text : null;
}

export function parseProgress(text) {
  if (typeof text !== "string" || text.length > MAX_SAVE_LENGTH) return { status: "corrupt" };
  try {
    const data = JSON.parse(text);
    if (isRecord(data) && Object.hasOwn(data, "format")) {
      if (data.format !== EXPORT_FORMAT || data.exportVersion !== 1)
        return { status: "unsupported" };
      return validateCharacter(data.character);
    }
    return validateCharacter(data);
  } catch {
    return { status: "corrupt" };
  }
}

export function importProgress(text, expectedRevision) {
  const result = parseProgress(text);
  return result.status === "ok"
    ? saveCharacter(result.character, expectedRevision)
    : { ok: false, reason: result.status };
}
