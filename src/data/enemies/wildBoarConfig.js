import { wildBoarArt } from "../wildBoarArt.js";

export const WILD_BOAR_ENCOUNTER_CHANCE = 0.5;

export const wildBoarEncounter = {
  id: "wild-boar",
  name: "Дикий кабан",
  kind: "mob",
  image: wildBoarArt,
  attack: 18,
  defense: 2,
  maxHealth: 25,
  currentHealth: 25,
};
