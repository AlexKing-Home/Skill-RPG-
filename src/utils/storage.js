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
import { normalizeSkillMastery } from "../data/skills.js";
import { getDefaultStatsForClass, skins } from "../data/skins.js";
import { getMaxStamina, normalizeCurrentStamina } from "../data/stamina.js";
import { createStarterKit } from "../data/starterKit.js";
import { getTravelNode, FLOOR_MAP_VERSION } from "../data/worldNavigation.js";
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
      ? createStarterKit(rest.classId)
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

function validItem(item) {
  return (
    isRecord(item) &&
    typeof item.id === "string" &&
    item.id.length > 0 &&
    typeof item.name === "string" &&
    item.name.length > 0 &&
    ["weapon", "armor", "material", "consumable"].includes(item.category) &&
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
    nonnegative(reward.coins) &&
    Array.isArray(reward.items) &&
    reward.items.every(validItem)
  );
}

function validEncounter(encounter) {
  if (encounter == null) return true;
  return (
    isRecord(encounter) &&
    encounter.id === wildBoarEncounter.id &&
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
        (worldState?.floorMapVersion === FLOOR_MAP_VERSION &&
          location.nodeId !== undefined &&
          !getTravelNode(location.nodeId)))) ||
    !validEncounter(activeEncounter) ||
    (lastLoot != null && !validReward(lastLoot))
  )
    return { status: "corrupt" };

  const normalized = normalizeCharacter(character);
  if (normalized.activeEncounter) {
    normalized.activeEncounter = {
      ...normalized.activeEncounter,
      image: wildBoarEncounter.image,
    };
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

export function loadSave() {
  try {
    const storage = globalThis.localStorage;
    const primary = decode(storage.getItem(SAVE_KEY));
    const backupRaw = storage.getItem(BACKUP_KEY);
    const backup = decode(backupRaw);
    const hasBackup = backup.status === "ok";
    if (primary.status === "ok") {
      if (hasBackup || backup.status === "unsupported") return { ...primary, hasBackup };
      try {
        storage.setItem(BACKUP_KEY, JSON.stringify(primary.character));
        return { ...primary, hasBackup: true };
      } catch {
        return { ...primary, hasBackup: false, backupFailed: true };
      }
    }
    // Never downgrade a save produced by a newer game.
    if (primary.status === "unsupported" || backup.status === "unsupported")
      return { status: "unsupported", hasBackup };
    if (hasBackup) {
      let repairFailed = false;
      try {
        storage.setItem(SAVE_KEY, backupRaw);
      } catch {
        repairFailed = true;
      }
      return { status: "recovered", character: backup.character, hasBackup, repairFailed };
    }
    return {
      status: primary.status === "missing" && backup.status === "missing" ? "missing" : "corrupt",
      hasBackup,
    };
  } catch {
    return { status: "unavailable", hasBackup: false };
  }
}

export function saveCharacter(character) {
  try {
    const result = validateCharacter(character);
    if (result.status !== "ok") return { ok: false, reason: result.status };
    const raw = JSON.stringify(result.character);
    if (raw.length > MAX_SAVE_LENGTH) return { ok: false, reason: "size" };
    const storage = globalThis.localStorage;
    const previousRaw = storage.getItem(SAVE_KEY);
    const previous = decode(previousRaw);
    const backup = decode(storage.getItem(BACKUP_KEY));
    if (previous.status === "unsupported") return { ok: false, reason: "unsupported" };
    if (backup.status === "unsupported") return { ok: false, reason: "unsupported" };
    // Rotate the last verified primary before replacing it. A corrupt primary
    // must never replace a valid backup. First save creates both copies.
    if (previous.status === "ok" && (raw !== previousRaw || backup.status !== "ok")) {
      storage.setItem(BACKUP_KEY, previousRaw);
    } else if (previous.status !== "ok" && backup.status !== "ok") {
      storage.setItem(BACKUP_KEY, raw);
    }
    if (raw !== previousRaw) storage.setItem(SAVE_KEY, raw);
    return { ok: true, character: result.character };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function loadCharacter() {
  return loadSave().character ?? null;
}

export function restoreBackup() {
  try {
    const backup = decode(globalThis.localStorage.getItem(BACKUP_KEY));
    if (backup.status !== "ok") return { ok: false, reason: backup.status };
    return saveCharacter(backup.character);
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

export function importProgress(text) {
  const result = parseProgress(text);
  return result.status === "ok"
    ? saveCharacter(result.character)
    : { ok: false, reason: result.status };
}
