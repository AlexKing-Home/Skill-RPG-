import { useState } from "react";
import { asset } from "../data/assets.js";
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
    <main className="screen screen--welcome screen--welcome-exact">
      <section className="welcome-panel welcome-panel--exact" aria-label="Главное меню">
        {/* The approved menu is one uninterrupted illustration. All activation
            targets below are real, keyboard-accessible controls anchored to it. */}
        <h1 className="welcome-title-art">
          <img
            className="welcome-landscape"
            src={asset("ui/refresh/welcome-reference.webp")}
            alt="Skill RPG — Dark Fantasy Adventure"
          />
        </h1>
        <button
          className="welcome-art-button welcome-art-button--continue"
          type="button"
          disabled={busy}
          onClick={onContinue}
          aria-label="Продолжить"
        >
          <span className="welcome-control-label">Продолжить сохранение</span>
        </button>
        <button
          className="welcome-art-button welcome-art-button--create"
          type="button"
          disabled={busy}
          onClick={onCreate}
          aria-label="Создать персонажа"
        >
          <span className="welcome-control-label">Начать новую историю</span>
        </button>

        {/* The reference shows a saved game; do not falsely display that when
            a new player has no progress. Only this small status area changes. */}
        <span className={`welcome-reference-save ${hasSave ? "has-save" : "no-save"}`}>
          {hasSave ? (
            <span className="welcome-control-label">Сохранение найдено</span>
          ) : (
            <>◇ Сохранение пока не создано</>
          )}
        </span>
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
        <button
          className="welcome-art-button welcome-art-button--settings"
          type="button"
          aria-label="Настройки и сохранения"
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((value) => !value)}
        >
          <span className="welcome-control-label">Настройки</span>
        </button>
        {message ? (
          <p className="welcome-reference-message" role="status">
            {message}
          </p>
        ) : null}
      </section>
    </main>
  );
}
