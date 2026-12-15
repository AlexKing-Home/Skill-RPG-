import { useEffect, useRef, useState } from "react";
import { saveCharacter } from "../utils/storage.js";
import {
  createSession,
  deriveSession,
  changeCharacteristic,
  changeEquipment,
  playerAction,
  enemyTick,
  regenerateHealth,
  finishBattle,
  rest,
  travel,
  startEncounter,
  flee,
  openChest,
} from "./sessionState.js";

export function useGameSession(character, onBack) {
  const [session, setSession] = useState(() => createSession(character));
  const [saveError, setSaveError] = useState(false);
  const snapshotRef = useRef(session);
  const [activeTab, setActiveTab] = useState(character.activeEncounter ? "battle" : "map");
  const [trainingMode, setTrainingMode] = useState(false);
  const [characterSection, setCharacterSection] = useState("character");
  const derived = deriveSession(session);
  const { maxHealth, willBonuses } = derived;

  // One commit for each game action. Timers and handlers always read the latest snapshot.
  function persist(changes) {
    if (!changes) return false;
    const nextSnapshot = { ...snapshotRef.current, ...changes };
    snapshotRef.current = nextSnapshot;
    setSession(nextSnapshot);
    setSaveError(!saveCharacter(nextSnapshot).ok);
    return true;
  }

  useEffect(() => {
    if (willBonuses.regenerationPerTick <= 0) return undefined;
    const intervalId = window.setInterval(() => {
      persist(regenerateHealth(snapshotRef.current));
    }, willBonuses.regenerationIntervalMs);
    return () => window.clearInterval(intervalId);
  }, [maxHealth, willBonuses.regenerationIntervalMs, willBonuses.regenerationPerTick]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      persist(enemyTick(snapshotRef.current));
    }, 100);
    return () => window.clearInterval(timer);
  }, []);

  function handleEquipItem(itemId) {
    return persist(changeEquipment(snapshotRef.current, itemId));
  }

  function handleUnequipItem(slotId) {
    return persist(changeEquipment(snapshotRef.current, slotId, true));
  }

  function handleStatChange(key, delta) {
    persist(changeCharacteristic(snapshotRef.current, key, delta));
  }

  function handleBasicAction(direction) {
    const result = playerAction(snapshotRef.current, { direction });
    if (result.accepted) persist(result.changes);
    return result;
  }

  function handleSkillActivate(skill) {
    const result = playerAction(snapshotRef.current, { skill });
    if (!result.accepted) return false;
    persist(result.changes);
    return { activated: true, unlockedSkill: result.unlockedSkill };
  }

  function handleFinishBattle() {
    if (persist(finishBattle(snapshotRef.current))) setActiveTab("map");
  }

  function handleRest() {
    persist(rest(snapshotRef.current));
  }

  function handleTabChange(nextTab) {
    if (snapshotRef.current.activeEncounter && nextTab !== "battle") return;
    if (nextTab !== "battle") setTrainingMode(false);
    setActiveTab(nextTab);
    if (nextTab === "character") setCharacterSection("character");
  }

  function handleTravel(nodeId) {
    persist(travel(snapshotRef.current, nodeId));
  }

  function handleEncounter(encounter) {
    if (trainingMode) return;
    if (!persist(startEncounter(snapshotRef.current, encounter))) return;
    setTrainingMode(false);
    setActiveTab("battle");
  }

  function handleStartTraining() {
    if (snapshotRef.current.activeEncounter) return;
    setTrainingMode(true);
    setActiveTab("battle");
  }

  function handleEndTraining() {
    setTrainingMode(false);
    setActiveTab("location");
  }

  function handleFleeBattle() {
    if (persist(flee(snapshotRef.current))) setActiveTab("map");
  }

  function retrySave() {
    const result = saveCharacter(snapshotRef.current);
    setSaveError(!result.ok);
    return result.ok;
  }

  function handleHome() {
    if (snapshotRef.current.activeEncounter) return;
    if (retrySave()) onBack();
  }

  function handleOpenChest(chestId) {
    persist(openChest(snapshotRef.current, chestId));
  }

  return {
    ...session,
    ...derived,
    saveError,
    retrySave,
    saveSnapshot: session,
    activeTab,
    trainingMode,
    characterSection,
    setCharacterSection,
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
  };
}
