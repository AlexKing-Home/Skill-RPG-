import { lazy, Suspense } from "react";
import SaveTransfer from "../components/SaveTransfer.jsx";
import BattleView from "../components/BattleView.jsx";
import BottomNav from "../components/BottomNav.jsx";
import CharacterDetailsView from "../components/CharacterDetailsView.jsx";
import CharacterSkillsView from "../components/CharacterSkillsView.jsx";
import CharacterStatsView from "../components/CharacterStatsView.jsx";
import InventoryView from "../components/InventoryView.jsx";
import GameTabs from "../components/GameTabs.jsx";
import PlaceholderView from "../components/PlaceholderView.jsx";
import PlayerHud from "../components/PlayerHud.jsx";
import WorldMapView from "../components/WorldMapView.jsx";
import { skins } from "../data/skins.js";
import { getDedicatedLocation } from "../data/locationRegistry.js";
import { useGameSession } from "../game/useGameSession.js";
import "../game-interface.css";

const DedicatedLocationView = lazy(() => import("../components/DedicatedLocationView.jsx"));
const DungeonLocationView = lazy(() => import("../components/DungeonLocationView.jsx"));
const ForestLocationView = lazy(() => import("../components/ForestLocationView.jsx"));
const LocationMapView = lazy(() => import("../components/LocationMapView.jsx"));
const MeadowLocationView = lazy(() => import("../components/MeadowLocationView.jsx"));
const RuinsLocationView = lazy(() => import("../components/RuinsLocationView.jsx"));
const SettlementLocationView = lazy(() => import("../components/SettlementLocationView.jsx"));
const StartCityLocationView = lazy(() => import("../components/StartCityLocationView.jsx"));

function LocationFallback() {
  return (
    <div className="embedded-art-status" role="status" aria-live="polite">
      Загрузка локации…
    </div>
  );
}

export default function CharacterScreen({ character, onBack, revision }) {
  const {
    saveError,
    retrySave,
    reloadSaved,
    saveSnapshot,
    activeTab,
    activeEncounter,
    trainingMode,
    characterSection,
    setCharacterSection,
    skillMastery,
    location,
    worldState,
    progression,
    level,
    maxHealth,
    maxStamina,
    currentHealth,
    currentStamina,
    combatProfile,
    activeCharacter,
    handleEquipItem,
    handleUnequipItem,
    handleStatChange,
    handleBasicAction,
    handleSkillActivate,
    handleFinishBattle,
    handleRest,
    handleTabChange,
    handleTravel,
    handleEncounter,
    handleStartTraining,
    handleEndTraining,
    handleFleeBattle,
    handleHome,
    handleOpenChest,
  } = useGameSession(character, onBack, revision);

  let content;
  if (activeTab === "character") {
    if (characterSection === "character") {
      content = (
        <CharacterDetailsView
          character={activeCharacter}
          currentHealth={currentHealth}
          maxHealth={maxHealth}
          level={level}
          progression={progression}
          currentStamina={currentStamina}
          maxStamina={maxStamina}
          onOpenSkills={() => setCharacterSection("skills")}
          onOpenStats={() => setCharacterSection("stats")}
          onUnequip={handleUnequipItem}
        />
      );
    } else if (characterSection === "skills") {
      content = <CharacterSkillsView character={activeCharacter} mode="skills" />;
    } else if (characterSection === "mastery") {
      content = <CharacterSkillsView character={activeCharacter} mode="mastery" />;
    } else if (characterSection === "stats") {
      content = <CharacterStatsView character={activeCharacter} onStatChange={handleStatChange} />;
    } else if (characterSection === "inventory") {
      content = <InventoryView character={activeCharacter} onEquip={handleEquipItem} />;
    } else {
      content = <PlaceholderView type={characterSection} />;
    }
  } else if (activeTab === "location") {
    const isStartCity = location.nodeId === "start-city";
    const isMeadows = ["field", "meadows"].includes(location.nodeId);
    const isForest = location.nodeId === "forest";
    const isRuins = location.nodeId === "ruins";
    const isSettlement = location.nodeId === "settlement";
    const isDungeon = location.nodeId === "dungeon";
    const dedicatedLocation = getDedicatedLocation(location.nodeId);

    let locationContent;
    if (isStartCity) {
      locationContent = <StartCityLocationView onStartTraining={handleStartTraining} />;
    } else if (isMeadows) {
      locationContent = (
        <MeadowLocationView worldState={worldState} onOpenChest={handleOpenChest} />
      );
    } else if (isForest) {
      locationContent = <ForestLocationView />;
    } else if (isRuins) {
      locationContent = <RuinsLocationView />;
    } else if (isSettlement) {
      locationContent = <SettlementLocationView />;
    } else if (isDungeon) {
      locationContent = <DungeonLocationView />;
    } else if (dedicatedLocation) {
      locationContent = <DedicatedLocationView location={location} />;
    } else {
      locationContent = (
        <LocationMapView
          location={location}
          worldState={worldState}
          onOpenChest={handleOpenChest}
        />
      );
    }

    content = <Suspense fallback={<LocationFallback />}>{locationContent}</Suspense>;
  } else if (activeTab === "battle") {
    content = (
      <BattleView
        encounter={activeEncounter}
        trainingMode={trainingMode}
        currentStamina={currentStamina}
        maxStamina={maxStamina}
        onSkillActivate={trainingMode ? () => ({ activated: true }) : handleSkillActivate}
        onBasicAction={trainingMode ? undefined : handleBasicAction}
        onFinish={trainingMode ? undefined : handleFinishBattle}
        onFlee={activeEncounter ? handleFleeBattle : undefined}
        onExitTraining={trainingMode ? handleEndTraining : undefined}
        findSkill={combatProfile.findSkill}
        currentMastery={
          combatProfile.masteryKey ? (skillMastery[combatProfile.masteryKey] ?? 0) : 0
        }
        weaponLabel={combatProfile.label}
      />
    );
  } else if (activeTab === "inventory") {
    content = <InventoryView character={activeCharacter} onEquip={handleEquipItem} />;
  } else if (activeTab === "tasks") {
    content = <PlaceholderView type={activeTab} />;
  } else {
    content = (
      <WorldMapView
        location={location}
        onTravel={handleTravel}
        onEncounter={handleEncounter}
        onRest={handleRest}
      />
    );
  }

  const topTab = ["map", "location", "battle", "character"].includes(activeTab) ? activeTab : "map";
  const profileMode = activeTab === "character";
  const battleLocked = Boolean(activeEncounter);
  const portrait = skins.find((skin) => skin.id === activeCharacter.skinId)?.image;
  const profileTabs = [
    { id: "character", label: "Обзор", icon: "♟" },
    { id: "skills", label: "Навыки", icon: "⚔" },
    { id: "mastery", label: "Мастерство", icon: "✦" },
    { id: "stats", label: "Характеристики", icon: "▥" },
  ];

  return (
    <main className="screen screen--game">
      <section
        className={`game-shell game-shell--rpg2 game-shell--${activeTab} ${profileMode ? "game-shell--character-reference" : ""}`}
      >
        <PlayerHud
          nickname={character.nickname}
          level={level}
          currentHealth={currentHealth}
          maxHealth={maxHealth}
          currentStamina={currentStamina}
          maxStamina={maxStamina}
          progression={progression}
          mode={activeTab}
          portrait={portrait}
          skinId={activeCharacter.skinId}
          showHealth={activeEncounter?.status === "active"}
          coins={Math.max(0, Math.floor(Number(activeCharacter.coins) || 0))}
        />

        {saveError ? (
          <div className="save-transfer" role="alert">
            <p>
              {saveError === "conflict"
                ? "Сохранение изменилось в другой вкладке. Игра приостановлена, чтобы не затереть прогресс. Экспортируй данные этой вкладки или вернись к актуальному сохранению."
                : "Прогресс не записан. Повтори сохранение или экспортируй текущие данные перед выходом."}
            </p>
            {saveError === "conflict" ? (
              <button type="button" onClick={reloadSaved}>
                Вернуться к актуальному сохранению
              </button>
            ) : (
              <button type="button" onClick={retrySave}>
                Повторить сохранение
              </button>
            )}
            <SaveTransfer character={saveSnapshot} />
          </div>
        ) : null}

        {profileMode ? (
          <>
            <h1 className="reference-section-title">Персонаж</h1>
            <nav className="profile-tabs" aria-label="Разделы персонажа">
              {profileTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={characterSection === tab.id}
                  onClick={() => setCharacterSection(tab.id)}
                >
                  <span aria-hidden="true">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </>
        ) : activeTab === "inventory" || activeTab === "tasks" ? null : (
          <GameTabs activeTab={topTab} onChange={handleTabChange} locked={battleLocked} />
        )}

        <div
          key={`${activeTab}:${profileMode ? characterSection : ""}`}
          className={`game-content fantasy-panel ${
            profileMode ? "game-content--character-reference" : ""
          }`}
        >
          {content}
        </div>

        <BottomNav
          active={activeTab}
          onChange={handleTabChange}
          onHome={handleHome}
          locked={battleLocked}
        />
      </section>
    </main>
  );
}
