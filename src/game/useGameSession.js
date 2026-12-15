import { useEffect, useRef, useState } from "react";
import { saveCharacter, withSaveLock } from "../utils/storage.js";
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

export function useGameSession(character, onBack, revision) {
  const [session, setSession] = useState(() => createSession(character));
  const [saveError, setSaveError] = useState(false);
  const snapshotRef = useRef(session);
  const revisionRef = useRef(revision ?? null);
  const queueRef = useRef(Promise.resolve());
  const pendingRef = useRef(0);
  const errorRef = useRef(false);
  const leavingRef = useRef(false);

  function queueSave(nextSnapshot) {
    pendingRef.current += 1;
    const task = queueRef.current.then(async () => {
      const result =
        errorRef.current === "conflict"
          ? { ok: false, reason: "conflict" }
          : await withSaveLock(() => saveCharacter(nextSnapshot, revisionRef.current));
      if (result.revision) revisionRef.current = result.revision;
      errorRef.current = result.ok ? false : result.reason;
      setSaveError(errorRef.current);
      pendingRef.current -= 1;
      return result.ok;
    });
    queueRef.current = task;
    return task;
  }

  useEffect(() => {
    const canExit = () => !pendingRef.current && !errorRef.current;
    const warn = (event) => {
      if (canExit()) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.skillRpgCanExit = canExit;
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (window.skillRpgCanExit === canExit) delete window.skillRpgCanExit;
    };
  }, []);
  const [activeTab, setActiveTab] = useState(character.activeEncounter ? "battle" : "map");
  const [trainingMode, setTrainingMode] = useState(false);
  const [characterSection, setCharacterSection] = useState("character");
  const derived = deriveSession(session);
  const { maxHealth, willBonuses } = derived;

  // One commit for each game action. Timers and handlers always read the latest snapshot.
  function persist(changes) {
    if (!changes || errorRef.current === "conflict" || leavingRef.current) return false;
    const nextSnapshot = { ...snapshotRef.current, ...changes };
    snapshotRef.current = nextSnapshot;
    setSession(nextSnapshot);
    queueSave(nextSnapshot);
    return true;
  }

  useEffect(() => {
    if (saveError === "conflict" || willBonuses.regenerationPerTick <= 0) return undefined;
    const intervalId = window.setInterval(() => {
      persist(regenerateHealth(snapshotRef.current));
    }, willBonuses.regenerationIntervalMs);
    return () => window.clearInterval(intervalId);
  }, [maxHealth, willBonuses.regenerationIntervalMs, willBonuses.regenerationPerTick, saveError]);

  useEffect(() => {
    if (session.activeEncounter?.status !== "active" || saveError === "conflict") return undefined;
    persist(enemyTick(snapshotRef.current));
    const timer = window.setInterval(() => {
      persist(enemyTick(snapshotRef.current));
    }, 100);
    return () => window.clearInterval(timer);
  }, [session.activeEncounter?.status, saveError]);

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
    if (result.accepted && !persist(result.changes))
      return { accepted: false, message: "Сначала разреши конфликт сохранения." };
    return result;
  }

  function handleSkillActivate(skill) {
    const result = playerAction(snapshotRef.current, { skill });
    if (!result.accepted || !persist(result.changes)) return false;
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
    return queueSave(snapshotRef.current);
  }

  async function reloadSaved() {
    if (
      leavingRef.current ||
      !window.confirm(
        "Вернуться к актуальному сохранению? Несохранённые изменения этой вкладки будут потеряны. Сначала экспортируй их при необходимости.",
      )
    )
      return;
    leavingRef.current = true;
    await queueRef.current;
    await onBack();
  }

  async function handleHome() {
    if (snapshotRef.current.activeEncounter || leavingRef.current) return;
    if (errorRef.current === "conflict") return reloadSaved();
    leavingRef.current = true;
    if (await retrySave()) await onBack();
    else leavingRef.current = false;
  }

  function handleOpenChest(chestId) {
    persist(openChest(snapshotRef.current, chestId));
  }

  return {
    ...session,
    ...derived,
    saveError,
    retrySave,
    reloadSaved,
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
