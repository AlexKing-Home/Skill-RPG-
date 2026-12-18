import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

async function read(relativePath) {
  return readFile(new URL(relativePath, import.meta.url), "utf8");
}

const appSource = await read("../src/App.jsx");
const welcomeSource = await read("../src/screens/WelcomeScreen.jsx");
const creationSource = await read("../src/screens/CharacterCreationScreen.jsx");
const characterScreenSource = await read("../src/screens/CharacterScreen.jsx");
const controllerSource = await read("../src/game/useGameSession.js");
const sessionSource = await read("../src/game/sessionState.js");
const skinCardSource = await read("../src/components/SkinCard.jsx");
const tabsSource = await read("../src/components/GameTabs.jsx");
const detailsSource = await read("../src/components/CharacterDetailsView.jsx");
const statsSource = await read("../src/components/CharacterStatsView.jsx");
const skillsSource = await read("../src/components/CharacterSkillsView.jsx");
const playerHudSource = await read("../src/components/PlayerHud.jsx");
const battleViewSource = await read("../src/components/BattleView.jsx");
const battleStatusSource = await read("../src/components/BattleStatus.jsx");
const worldMapSource = await read("../src/components/WorldMapView.jsx");
const bottomNavSource = await read("../src/components/BottomNav.jsx");
const placeholderSource = await read("../src/components/PlaceholderView.jsx");
const inventorySource = await read("../src/components/InventoryView.jsx");
const encounterSource = await read("../src/data/travelEncounters.js");

test("creating a character opens the integrated game screen", () => {
  assert.match(appSource, /setScreen\("character"\)/);
  assert.match(appSource, /<CharacterScreen character=\{character\}/);
  assert.match(appSource, /styles\/app-theme\.css/);
});

test("game screen contains HUD maps tabs and integrated character profile", () => {
  assert.match(characterScreenSource, /<PlayerHud/);
  assert.match(characterScreenSource, /<GameTabs/);
  assert.match(characterScreenSource, /WorldMapView/);
  assert.match(characterScreenSource, /LocationMapView/);
  assert.match(characterScreenSource, /CharacterDetailsView/);
  assert.match(characterScreenSource, /game-content--character-reference/);
  assert.match(characterScreenSource, /<BottomNav/);
});

test("welcome and creation menu buttons have real click handlers", () => {
  assert.match(welcomeSource, /onClick=\{onContinue\}/);
  assert.match(welcomeSource, /onClick=\{onCreate\}/);
  assert.match(creationSource, /onClick=\{onBack\}/);
  assert.match(creationSource, /onClick=\{\(\) => chooseGender\("male"\)\}/);
  assert.match(creationSource, /onClick=\{\(\) => chooseGender\("female"\)\}/);
  assert.match(creationSource, /type="submit"/);
});

test("class cards tabs bottom navigation and equipment slots are clickable", () => {
  assert.match(skinCardSource, /onClick=\{onSelect\}/);
  assert.match(tabsSource, /onClick=\{\(\) => onChange\(tab\.id\)\}/);
  assert.match(bottomNavSource, /onClick=/);
  assert.match(bottomNavSource, /item\.id === "home"/);
  assert.match(bottomNavSource, /onHome\(\)/);
  assert.match(bottomNavSource, /onChange\(item\.id\)/);
  assert.match(detailsSource, /onClick=\{\(\) => handleSlotClick\(slot, item\)\}/);
});

test("character profile has its own live tabs and the same universal bottom navigation", () => {
  for (const label of ["Обзор", "Навыки", "Мастерство", "Характеристики"]) {
    assert.match(characterScreenSource, new RegExp(label));
  }
  assert.match(characterScreenSource, /aria-label="Разделы персонажа"/);
  assert.match(bottomNavSource, /const mainItems/);
  assert.doesNotMatch(bottomNavSource, /const characterItems/);
});

test("character subsections stay inside the character tab", () => {
  assert.match(controllerSource, /\[characterSection, setCharacterSection\]/);
  assert.match(characterScreenSource, /characterSection === "character"/);
  assert.match(characterScreenSource, /characterSection === "mastery"/);
  assert.match(characterScreenSource, /onClick=\{\(\) => setCharacterSection\(tab\.id\)\}/);
  assert.match(characterScreenSource, /active=\{activeTab\}/);
  assert.match(characterScreenSource, /onChange=\{handleTabChange\}/);
  assert.match(placeholderSource, /title: "Навыки"/);
  assert.match(placeholderSource, /title: "Характеристики"/);
});

test("characteristic rows include accuracy mobility and plus-minus controls", () => {
  assert.match(statsSource, /key: "accuracy", label: "Точность"/);
  assert.match(statsSource, /key: "mobility", label: "Мобильность"/);
  assert.match(statsSource, /character-stat-button--minus/);
  assert.match(statsSource, /character-stat-button--plus/);
  assert.match(statsSource, /onStatChange\(stat\.key, -1\)/);
  assert.match(statsSource, /onStatChange\(stat\.key, 1\)/);
  assert.match(statsSource, /disabled=\{value <= 0\}/);
  assert.match(controllerSource, /function handleStatChange\(key, delta\)/);
  assert.match(sessionSource, /stats: nextStats/);
  assert.match(controllerSource, /function persist\(changes\)/);
});

test("character HUD includes stamina and skill mastery progression", () => {
  assert.match(playerHudSource, /hud-resource--stamina/);
  assert.match(playerHudSource, /ВЫНОСЛИВОСТЬ/);
  assert.match(playerHudSource, /currentStamina/);
  assert.match(playerHudSource, /maxStamina/);
  assert.match(playerHudSource, /МАСТЕРСТВО/);
  assert.match(playerHudSource, /progression\.percent/);
  assert.match(characterScreenSource, /progression=\{progression\}/);
  assert.match(playerHudSource, /showHealth &&/);
  assert.match(characterScreenSource, /showHealth=\{activeEncounter\?\.status === "active"\}/);
  assert.match(playerHudSource, /player-hud--portrait player-hud--/);
  assert.doesNotMatch(playerHudSource, /reference-crest\.webp/);
});

test("wild boar encounter provides and displays enemy artwork in battle", () => {
  assert.match(encounterSource, /image: wildBoarArt/);
  assert.match(encounterSource, /attack: 18/);
  assert.match(encounterSource, /defense: 2/);
  assert.match(encounterSource, /maxHealth: 25/);
  assert.match(battleViewSource, /className="battle-card__enemy-art"/);
  assert.match(battleViewSource, /className="battle-enemy-health"/);
  assert.match(battleViewSource, /enemyHealthPercent/);
  assert.match(battleViewSource, /\{enemyCurrentHealth\} \/ \{enemyMaxHealth\}/);
});

test("battle direction buttons define their basic combat actions", () => {
  assert.match(battleViewSource, /left: "УДАР СЛЕВА!"/);
  assert.match(battleViewSource, /right: "УДАР СПРАВА!"/);
  assert.match(battleViewSource, /up: "БЛОК!"/);
  assert.match(battleViewSource, /down: "ПАРИРОВАНИЕ!"/);
  assert.match(battleViewSource, /function handleDirection\(directionId\)/);
  assert.match(battleViewSource, /onClick=\{\(\) => handleDirection\(direction\.id\)\}/);
});

test("battle action notification appears only after the shared 1.5 second combo window", () => {
  assert.match(battleViewSource, /COMBO_INPUT_TIMEOUT_MS = 1500/);
  assert.match(battleViewSource, /function resolveCombo\(sequence\)/);
  assert.match(battleViewSource, /sequence\.length === 1/);
  assert.match(battleViewSource, /showAction\(BASIC_ACTIONS\[sequence\[0\]\]\)/);
  assert.match(battleViewSource, /resolveComboRef\.current\(comboSequenceRef\.current\)/);
  assert.match(battleViewSource, /"Ввод комбинации…"/);
});

test("battle resolves skills through the active weapon profile instead of hardcoded sword logic", () => {
  assert.doesNotMatch(battleViewSource, /findOneHandedSwordSkill/);
  assert.match(battleViewSource, /typeof findSkill === "function" \? findSkill\(sequence\) : null/);
  assert.match(battleViewSource, /onSkillActivate \? onSkillActivate\(skill\) : true/);
  assert.match(
    battleViewSource,
    /showAction\(`НАВЫК: \$\{skill\.name\}! −\$\{skill\.staminaCost\} ВЫН\.`\)/,
  );
  assert.match(battleViewSource, /НЕДОСТАТОЧНО ВЫНОСЛИВОСТИ!/);
  assert.match(sessionSource, /getCombatProfile\(state\.classId, equipment\)/);
  assert.match(characterScreenSource, /findSkill=\{combatProfile\.findSkill\}/);
});

test("character combat state applies damage stamina and weapon mastery together", () => {
  assert.match(controllerSource, /function handleSkillActivate\(skill\)/);
  assert.match(controllerSource, /playerAction\(snapshotRef\.current, \{ skill \}\)/);
  assert.match(controllerSource, /persist\(result\.changes\)/);
  assert.match(sessionSource, /increaseWeaponMastery\(current\.skillMastery, masteryKey\)/);
  assert.match(sessionSource, /skillMastery: nextSkillMastery/);
  assert.match(
    characterScreenSource,
    /onSkillActivate=\{trainingMode \? \(\) => \(\{ activated: true \}\) : handleSkillActivate\}/,
  );
});
test("world map rest button restores stamina to the current maximum and persists it", () => {
  assert.match(worldMapSource, />\s*Отдохнуть\s*</);
  assert.match(worldMapSource, /onClick=\{onRest\}/);
  assert.match(controllerSource, /persist\(rest\(snapshotRef\.current\)\)/);
  assert.match(characterScreenSource, /onRest=\{handleRest\}/);
});

test("active encounters lock navigation and expose an explicit flee action", () => {
  assert.match(
    controllerSource,
    /if \(snapshotRef\.current\.activeEncounter && nextTab !== "battle"\) return/,
  );
  assert.match(sessionSource, /if \(state\.activeEncounter\) return null/);
  assert.match(characterScreenSource, /const battleLocked = Boolean\(activeEncounter\)/);
  assert.match(characterScreenSource, /locked=\{battleLocked\}/);
  assert.match(controllerSource, /function handleFleeBattle\(\)/);
  assert.match(characterScreenSource, /onFlee=\{activeEncounter \? handleFleeBattle : undefined\}/);
  assert.match(battleViewSource, /className="battle-flee"/);
  assert.match(battleViewSource, />\s*Бегство\s*</);
});

test("battle combo timer starts once on the first input and does not restart", () => {
  assert.match(battleViewSource, /function startComboTimer\(\)/);
  assert.match(battleViewSource, /if \(comboTimerRef\.current !== null\) return/);
  assert.match(battleViewSource, /startComboTimer\(\)/);
  assert.doesNotMatch(battleViewSource, /restartComboTimer/);
  assert.match(battleViewSource, /comboTimerRef\.current = null/);
  assert.match(battleViewSource, /comboSequenceRef\.current = \[\]/);
  assert.match(battleViewSource, /setComboSequence\(\[\]\)/);
  assert.match(battleViewSource, /battle-combo__timer-fill/);
  assert.match(battleViewSource, /animationDuration: `\$\{COMBO_INPUT_TIMEOUT_MS\}ms`/);
});

test("regeneration timer depends on regeneration parameters rather than stamina or travel state", () => {
  assert.match(controllerSource, /snapshotRef/);
  assert.match(
    controllerSource,
    /\}, \[\s*maxHealth,\s*willBonuses\.regenerationIntervalMs,\s*willBonuses\.regenerationPerTick,\s*saveError,?\s*\]\);/,
  );
  assert.doesNotMatch(controllerSource, /\}, \[[^\]]*currentStamina[^\]]*\]\);/);
});

test("character summary stats use vector icons instead of text glyphs", () => {
  assert.match(detailsSource, /function CharacterStatIcon/);
  assert.match(detailsSource, /<CharacterStatIcon type=\{stat\.id\}/);
  assert.doesNotMatch(detailsSource, /icon: "♛"/);
  assert.doesNotMatch(detailsSource, /icon: "⬡"/);
});

test("reference character view keeps portrait stats and equipment in one integrated page", () => {
  assert.match(detailsSource, /character-overview-panels/);
  assert.match(detailsSource, /character-summary__portrait/);
  assert.match(detailsSource, /character-stat-grid/);
  assert.match(detailsSource, /equipment-grid/);
  assert.match(detailsSource, /Уровень героя/);
  assert.match(detailsSource, /Сила атаки/);
});

test("mastery unlock progression is visible and enforced in combat", () => {
  assert.match(skillsSource, /Открыто приёмов:/);
  assert.match(skillsSource, /Следующий:/);
  assert.match(skillsSource, /masteryRequired/);
  assert.match(battleViewSource, /ПРИЁМ ЗАКРЫТ:/);
  assert.match(battleViewSource, /НОВЫЙ ПРИЁМ:/);
  assert.match(characterScreenSource, /currentMastery=/);
  assert.match(sessionSource, /unlockedSkill/);
});

test("combat profile follows the weapon currently stored in the primary equipment slot", () => {
  assert.match(sessionSource, /getCombatProfile\(state\.classId, equipment\)/);
  assert.match(characterScreenSource, /combatProfile\.masteryKey/);
  assert.match(sessionSource, /combatProfile\.skills/);
});

test("character creation hides the archer class", async () => {
  const skinsSource = await read("../src/data/skins.js");
  assert.match(
    skinsSource,
    /creationClassOrder = \["swordsman", "spearman", "assassin", "katana", "rapier"\]/,
  );
  assert.match(creationSource, /getSkinsByGender\(gender\)/);
});

test("starter inventory is rendered as a real game view", () => {
  assert.match(characterScreenSource, /<InventoryView character=\{activeCharacter\}/);
  assert.match(inventorySource, /Монеты:/);
  assert.match(inventorySource, /item\.effect\?\.type === "heal"/);
  assert.doesNotMatch(characterScreenSource, /\["tasks", "inventory"\]\.includes\(activeTab\)/);
});

test("equipped starter items contribute attack and defense without mutating base stats", () => {
  assert.match(sessionSource, /getEquipmentCombatBonuses\(equipment\)/);
  assert.match(sessionSource, /stats: combatStats/);
  assert.match(controllerSource, /saveCharacter\(nextSnapshot, revisionRef\.current\)/);
  assert.match(sessionSource, /resolvePlayerAction\(current, action, now\)/);
});

test("equipment moves between slots and inventory through explicit controls", () => {
  assert.match(controllerSource, /function handleEquipItem\(itemId\)/);
  assert.match(sessionSource, /equipInventoryItem\(equipment, inventory, itemId, skillMastery\)/);
  assert.match(controllerSource, /function handleUnequipItem\(slotId\)/);
  assert.match(sessionSource, /unequipItem\(equipment, inventory, itemId\)/);
  assert.match(sessionSource, /equipment: result\.equipment/);
  assert.match(sessionSource, /inventory: result\.inventory/);
  assert.match(detailsSource, /onUnequip\(selectedSlot\.id\)/);
  assert.match(detailsSource, />\s*Снять\s*</);
  assert.match(inventorySource, /onEquip\(item\.id\)/);
  assert.match(inventorySource, />\s*Надеть\s*</);
});

test("wild boar victory grants persistent loot", () => {
  assert.match(sessionSource, /rollWildBoarLoot\(random\)/);
  assert.match(sessionSource, /mergeInventoryItems\(current\.inventory, loot\.items\)/);
  assert.match(sessionSource, /coins: nextCoins/);
  assert.match(sessionSource, /lastLoot: lootRecord/);
  assert.match(controllerSource, /saveCharacter\(nextSnapshot, revisionRef\.current\)/);
  assert.match(inventorySource, /Последняя добыча:/);
});

test("battle result notification shows victory defeat and granted loot", () => {
  assert.match(sessionSource, /nextEncounter\?\.status !== "victory"/);
  assert.match(sessionSource, /nextEncounter\.rewardGranted/);
  assert.match(sessionSource, /reward: lootRecord/);
  assert.match(battleStatusSource, /Результат боя/);
  assert.match(battleStatusSource, /Добыча/);
  assert.match(battleStatusSource, /\+\{reward\.coins\}/);
  assert.match(battleStatusSource, /Предметов не выпало\./);
  assert.match(battleStatusSource, /Герой повержен\. Добыча не получена\./);
});
