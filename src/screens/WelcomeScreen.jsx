import { useState } from "react";
import { fantasyBackground, uiCrest } from "../data/assets.js";
import SaveTransfer from "../components/SaveTransfer.jsx";

export default function WelcomeScreen({
  hasSave,
  character,
  hasBackup,
  message,
  busy,
  onContinue,
  onCreate,
  onImport,
  onRestore,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <main className="screen screen--welcome">
      <img className="welcome-landscape" src={fantasyBackground} alt="" aria-hidden="true" />
      <section className="welcome-panel fantasy-panel ornate-panel">
        <div className="welcome-emblem" aria-hidden="true">
          <img src={uiCrest} alt="" />
        </div>
        <h1 className="game-logo">
          SKILL
          <span>RPG</span>
        </h1>
        <p className="welcome-title">Добро пожаловать в мир Skill RPG!</p>
        <p className="welcome-subtitle">Твоя история начинается сейчас.</p>
        <small className="visual-test-version">RPG 2.0 · Тестовая сборка</small>

        <div className="welcome-actions">
          <button
            className="menu-button menu-button--continue"
            type="button"
            disabled={busy}
            onClick={onContinue}
          >
            <span className="menu-button__icon" aria-hidden="true">
              ↻
            </span>
            <span className="menu-button__copy">
              <strong>Продолжить</strong>
              <small>Продолжить сохранение</small>
            </span>
            <span className="menu-button__arrow" aria-hidden="true">
              ›
            </span>
          </button>
          <button
            className="menu-button menu-button--create"
            type="button"
            disabled={busy}
            onClick={onCreate}
          >
            <span className="menu-button__icon" aria-hidden="true">
              ✦
            </span>
            <span className="menu-button__copy">
              <strong>Создать персонажа</strong>
              <small>Начать новую историю</small>
            </span>
            <span className="menu-button__arrow" aria-hidden="true">
              ›
            </span>
          </button>
        </div>

        <div className={`save-chip ${hasSave ? "save-chip--ready" : ""}`}>
          <span aria-hidden="true">{hasSave ? "◆" : "◇"}</span>
          {hasSave ? "Сохранение найдено" : "Сохранение пока не создано"}
        </div>
        <button
          className="welcome-settings"
          type="button"
          aria-label="Настройки и сохранения"
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((value) => !value)}
        >
          ⚙
        </button>
        <div className="welcome-save-settings" data-settings-open={settingsOpen}>
          <SaveTransfer
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
            character={character}
            onImport={onImport}
            busy={busy}
            onRestore={hasBackup ? onRestore : undefined}
          />
        </div>
        {message ? (
          <p className="status-message" role="status">
            {message}
          </p>
        ) : null}
      </section>
    </main>
  );
}
