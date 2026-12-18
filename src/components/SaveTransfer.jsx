import { useEffect, useState } from "react";
import { exportProgress, MAX_SAVE_LENGTH } from "../utils/storage.js";

export default function SaveTransfer({
  character,
  onImport,
  onRestore,
  busy = false,
  open,
  onOpenChange,
}) {
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const bridge = typeof window !== "undefined" ? window.skillRpgFiles : null;

  useEffect(() => {
    if (!bridge) return undefined;
    const receive = (event) => {
      try {
        const result = JSON.parse(event.data);
        if (result.text !== undefined) setText(result.text);
        setMessage(result.message ?? "");
      } catch {
        setMessage("Не удалось прочитать ответ файлового менеджера.");
      }
    };
    bridge.addEventListener("message", receive);
    return () => bridge.removeEventListener("message", receive);
  }, [bridge]);

  function prepareExport() {
    const exported = exportProgress(character);
    if (!exported) {
      setMessage("Не удалось подготовить сохранение.");
      return;
    }
    setText(exported);
    setMessage("Скопируй текст или сохрани JSON-файл.");
  }

  function download() {
    const exported = exportProgress(character);
    if (!exported) {
      setMessage("Не удалось подготовить сохранение.");
      return;
    }
    if (bridge) {
      bridge.postMessage(JSON.stringify({ action: "export", text: exported }));
      return;
    }
    const url = URL.createObjectURL(new Blob([exported], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "skill-rpg-save.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function readFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > MAX_SAVE_LENGTH * 4) throw new Error("size");
      const contents = await file.text();
      if (contents.length > MAX_SAVE_LENGTH) throw new Error("size");
      setText(contents);
      setMessage("Файл прочитан. Для применения нажми «Импортировать».");
    } catch {
      setMessage("Не удалось прочитать файл сохранения.");
    }
  }

  return (
    <details
      className="save-transfer"
      open={open}
      onToggle={onOpenChange ? (event) => onOpenChange(event.currentTarget.open) : undefined}
    >
      <summary>Сохранения и перенос прогресса</summary>
      <div className="save-transfer__actions">
        {character ? (
          <>
            <button type="button" onClick={prepareExport}>
              Экспорт текста
            </button>
            <button type="button" onClick={download}>
              Сохранить JSON-файл
            </button>
          </>
        ) : null}
        {onImport ? (
          <>
            {bridge ? (
              <button
                type="button"
                onClick={() => bridge.postMessage(JSON.stringify({ action: "import" }))}
              >
                Открыть JSON-файл
              </button>
            ) : (
              <label className="save-transfer__file">
                Открыть JSON-файл
                <input type="file" accept=".json,application/json,text/plain" onChange={readFile} />
              </label>
            )}
            <button
              type="button"
              onClick={async () => {
                if (await onImport(text)) setText("");
              }}
              disabled={busy || !text.trim()}
            >
              Импортировать
            </button>
          </>
        ) : null}
        {onRestore ? (
          <button type="button" disabled={busy} onClick={onRestore}>
            Восстановить резервную копию
          </button>
        ) : null}
      </div>
      <textarea
        aria-label="Данные сохранения"
        rows={4}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Вставь или скопируй текст сохранения"
        maxLength={MAX_SAVE_LENGTH}
      />
      {message ? <p role="status">{message}</p> : null}
    </details>
  );
}
