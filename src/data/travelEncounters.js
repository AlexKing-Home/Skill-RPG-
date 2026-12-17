import { wildBoarArt } from "./wildBoarArt.js";

import { WILD_BOAR_ENCOUNTER_CHANCE, wildBoarEncounter } from "./enemies/wildBoarConfig.js";
export { WILD_BOAR_ENCOUNTER_CHANCE, wildBoarEncounter } from "./enemies/wildBoarConfig.js";

export function resolveTravelEncounter(encounter) {
  if (!encounter || encounter.id === wildBoarEncounter.id) {
    return { ...wildBoarEncounter, ...(encounter ?? {}), image: wildBoarArt };
  }

  return encounter;
}

export function shouldTriggerWildBoarEncounter(randomValue = Math.random()) {
  return randomValue < WILD_BOAR_ENCOUNTER_CHANCE;
}

export function rollTravelEncounter(randomValue = Math.random()) {
  return shouldTriggerWildBoarEncounter(randomValue) ? { ...wildBoarEncounter } : null;
}
