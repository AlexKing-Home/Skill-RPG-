import { useMemo, useState } from "react";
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
  const initialSave = useMemo(() => loadSave(), []);
  const [screen, setScreen] = useState("welcome");
  const [character, setCharacter] = useState(initialSave.character ?? null);
  const [saveStatus, setSaveStatus] = useState(initialSave);
  const [message, setMessage] = useState(() => saveMessage(initialSave));

  function refreshSave() {
    const result = loadSave();
    setSaveStatus(result);
    setCharacter(result.character ?? null);
    return result;
  }

  function handleContinue() {
    const result = refreshSave();
    if (!result.character) {
      setMessage(saveMessage(result) || "Сохранение не найдено. Создай нового персонажа.");
      return;
    }
    setMessage("");
    setScreen("character");
  }

  function handleCreate(characterToSave) {
    const result = saveCharacter(characterToSave);
    if (!result.ok) {
      setMessage("Не удалось записать нового персонажа. Существующее сохранение не заменено.");
      setScreen("welcome");
      return;
    }
    setCharacter(result.character);
    setMessage("");
    setScreen("character");
  }

  function handleImport(text) {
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
    const result = importProgress(text);
    if (!result.ok) {
      setMessage("Импорт не записан. Проверь хранилище и версию сохранения.");
      return false;
    }
    refreshSave();
    setMessage("Прогресс импортирован. Нажми «Продолжить».");
    return true;
  }

  function handleRestore() {
    if (
      !window.confirm("Восстановить предыдущую резервную копию? Текущий прогресс может отличаться.")
    )
      return;
    const result = restoreBackup();
    if (!result.ok) {
      setMessage("Не удалось восстановить резервную копию.");
      return;
    }
    refreshSave();
    setMessage("Резервная копия восстановлена.");
  }

  function handleBack() {
    const result = refreshSave();
    setMessage(saveMessage(result));
    setScreen("welcome");
  }

  let content;
  if (screen === "create") {
    content = (
      <CharacterCreationScreen onBack={() => setScreen("welcome")} onCreate={handleCreate} />
    );
  } else if (screen === "character" && character) {
    content = <CharacterScreen character={character} onBack={handleBack} />;
  } else {
    content = (
      <WelcomeScreen
        hasSave={Boolean(character)}
        character={character}
        hasBackup={saveStatus.hasBackup}
        message={message}
        onContinue={handleContinue}
        onImport={handleImport}
        onRestore={handleRestore}
        onCreate={() => {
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
