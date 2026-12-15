import { useEffect, useRef, useState } from "react";
import "./styles/app-theme.css";
import { fantasyBackground } from "./data/assets.js";
import CharacterCreationScreen from "./screens/CharacterCreationScreen.jsx";
import CharacterScreen from "./screens/CharacterScreen.jsx";
import WelcomeScreen from "./screens/WelcomeScreen.jsx";
import {
  loadSave,
  saveCharacter,
  importProgress,
  parseProgress,
  restoreBackup,
  withSaveLock,
} from "./utils/storage.js";

function saveMessage(result) {
  if (result.status === "recovered")
    return result.repairFailed
      ? "Резервная копия загружена, но запись недоступна. Экспортируй прогресс."
      : "Основное сохранение повреждено или отсутствует. Восстановлена резервная копия.";
  if (result.status === "corrupt") return "Сохранение повреждено. Импортируй исправную копию.";
  if (result.status === "unsupported") return "Сохранение создано в более новой версии игры.";
  if (result.backupFailed)
    return "Основное сохранение доступно, но резервная копия не записана. Экспортируй прогресс.";
  if (result.status === "unavailable") return "Хранилище недоступно. Проверь настройки приложения.";
  return "";
}

export default function App() {
  const [screen, setScreen] = useState("welcome");
  const [saveStatus, setSaveStatus] = useState({ status: "loading" });
  const [message, setMessage] = useState("");
  const busyRef = useRef(false);
  const [busy, setBusy] = useState(true);
  const character = saveStatus.character ?? null;

  async function refreshSave() {
    const result = await withSaveLock(loadSave);
    setSaveStatus(result);
    return result;
  }

  useEffect(() => {
    let mounted = true;
    withSaveLock(loadSave).then((result) => {
      if (!mounted) return;
      setSaveStatus(result);
      setMessage(saveMessage(result));
      setBusy(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Prevent duplicate actions while a storage operation is queued behind another tab.
  async function run(operation) {
    if (busyRef.current || busy) return false;
    busyRef.current = true;
    setBusy(true);
    try {
      return await operation();
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function handleFailure(result, fallback) {
    if (result.reason === "conflict") {
      await refreshSave();
      setScreen("welcome");
      setMessage(
        "Сохранение изменилось в другой вкладке. Проверь актуальный прогресс и повтори действие.",
      );
    } else {
      setMessage(fallback);
    }
    return false;
  }

  function handleContinue() {
    return run(async () => {
      const result = await refreshSave();
      if (!result.character) {
        setMessage(saveMessage(result) || "Сохранение не найдено. Создай нового персонажа.");
        return false;
      }
      setMessage("");
      setScreen("character");
      return true;
    });
  }

  function handleCreate(characterToSave) {
    return run(async () => {
      const result = await withSaveLock(() =>
        saveCharacter(characterToSave, saveStatus.revision ?? null),
      );
      if (!result.ok) {
        setScreen("welcome");
        return handleFailure(result, "Не удалось записать нового персонажа. Проверь хранилище.");
      }
      setSaveStatus({
        status: "ok",
        hasBackup: true,
        character: result.character,
        revision: result.revision,
      });
      setMessage("");
      setScreen("character");
      return true;
    });
  }

  function handleImport(text) {
    return run(async () => {
      const parsed = parseProgress(text);
      if (parsed.status !== "ok") {
        setMessage(
          parsed.status === "unsupported"
            ? "Версия файла не поддерживается."
            : "Файл сохранения повреждён или неверного формата.",
        );
        return false;
      }
      if (
        saveStatus.status !== "missing" &&
        !window.confirm("Заменить текущий прогресс персонажем «" + parsed.character.nickname + "»?")
      )
        return false;
      const result = await withSaveLock(() => importProgress(text, saveStatus.revision ?? null));
      if (!result.ok)
        return handleFailure(result, "Импорт не записан. Проверь хранилище и версию сохранения.");
      await refreshSave();
      setMessage("Прогресс импортирован. Нажми «Продолжить».");
      return true;
    });
  }

  function handleRestore() {
    return run(async () => {
      if (
        !window.confirm(
          "Восстановить предыдущую резервную копию? Текущий прогресс может отличаться.",
        )
      )
        return false;
      const result = await withSaveLock(() => restoreBackup(saveStatus.revision ?? null));
      if (!result.ok) return handleFailure(result, "Не удалось восстановить резервную копию.");
      await refreshSave();
      setMessage(
        result.backupFailed
          ? "Резервная копия восстановлена, но отменить восстановление не удалось. Экспортируй прогресс."
          : "Резервная копия восстановлена.",
      );
      return true;
    });
  }

  async function handleBack() {
    const result = await refreshSave();
    setMessage(saveMessage(result));
    setScreen("welcome");
  }

  let content;
  if (screen === "create") {
    content = (
      <CharacterCreationScreen onBack={() => setScreen("welcome")} onCreate={handleCreate} />
    );
  } else if (screen === "character" && character) {
    content = (
      <CharacterScreen character={character} revision={saveStatus.revision} onBack={handleBack} />
    );
  } else {
    content = (
      <WelcomeScreen
        hasSave={Boolean(character)}
        character={character}
        hasBackup={saveStatus.hasBackup}
        message={busy && saveStatus.status === "loading" ? "Проверка сохранения…" : message}
        busy={busy}
        onContinue={handleContinue}
        onImport={handleImport}
        onRestore={handleRestore}
        onCreate={() => {
          if (busyRef.current || busy) return;
          if (
            saveStatus.status !== "missing" &&
            !window.confirm(
              "Начать новую историю? Текущее сохранение будет заменено при создании героя.",
            )
          )
            return;
          setMessage("");
          setScreen("create");
        }}
      />
    );
  }
  return <div style={{ "--fantasy-bg": `url("${fantasyBackground}")` }}>{content}</div>;
}
