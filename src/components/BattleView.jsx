import { useEffect, useRef, useState } from "react";
import { asset } from "../data/assets.js";
import BattleStatus from "./BattleStatus.jsx";
import "../battle.css";

const directions = [
  { id: "up", label: "Вверх", symbol: "↑", className: "battle-pad__button--up" },
  { id: "left", label: "Влево", symbol: "←", className: "battle-pad__button--left" },
  { id: "right", label: "Вправо", symbol: "→", className: "battle-pad__button--right" },
  { id: "down", label: "Вниз", symbol: "↓", className: "battle-pad__button--down" },
];

const BASIC_ACTIONS = {
  left: "УДАР СЛЕВА!",
  right: "УДАР СПРАВА!",
  up: "БЛОК!",
  down: "ПАРИРОВАНИЕ!",
};

const DIRECTION_SYMBOLS = {
  left: "←",
  right: "→",
  up: "↑",
  down: "↓",
};

const COMBO_INPUT_TIMEOUT_MS = 1500;
const MAX_COMBO_LENGTH = 5;

export default function BattleView({
  encounter,
  trainingMode = false,
  currentStamina = 0,
  maxStamina = 0,
  onSkillActivate,
  onBasicAction,
  onFinish,
  onFlee,
  onExitTraining,
  findSkill = null,
  currentMastery = 0,
  weaponLabel = "Оружие",
}) {
  const [activeAction, setActiveAction] = useState("");
  const [comboSequence, setComboSequence] = useState([]);
  const [comboTimerKey, setComboTimerKey] = useState(0);
  const actionTimerRef = useRef(null);
  const comboTimerRef = useRef(null);
  const comboSequenceRef = useRef([]);
  const canAct = trainingMode || encounter?.status === "active";
  const resolveComboRef = useRef(null);
  const enemyName = trainingMode
    ? "Тренировочный манекен"
    : (encounter?.name ?? "Нет активного противника");
  const enemyImage = trainingMode
    ? null
    : encounter?.id === "wild-boar"
      ? asset("ui/refresh/wild-boar.webp")
      : (encounter?.image ?? null);
  const enemyMaxHealth = trainingMode
    ? 0
    : Math.max(0, Math.floor(Number(encounter?.maxHealth) || 0));
  const rawEnemyCurrentHealth = encounter?.currentHealth ?? enemyMaxHealth;
  const enemyCurrentHealth = Math.min(
    enemyMaxHealth,
    Math.max(0, Math.floor(Number(rawEnemyCurrentHealth) || 0)),
  );
  const enemyHealthPercent =
    enemyMaxHealth > 0
      ? Math.min(100, Math.max(0, (enemyCurrentHealth / enemyMaxHealth) * 100))
      : 0;
  const staminaPercent =
    maxStamina > 0 ? Math.min(100, Math.max(0, (currentStamina / maxStamina) * 100)) : 0;

  useEffect(
    () => () => {
      window.clearTimeout(actionTimerRef.current);
      window.clearTimeout(comboTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (canAct) return;
    window.clearTimeout(comboTimerRef.current);
    comboTimerRef.current = null;
    comboSequenceRef.current = [];
    setComboSequence([]);
  }, [canAct]);

  function showAction(action) {
    if (!action) return;

    setActiveAction(action);
    window.clearTimeout(actionTimerRef.current);
    actionTimerRef.current = window.setTimeout(() => setActiveAction(""), 700);
  }

  function resolveCombo(sequence) {
    if (!canAct) return;

    if (sequence.length === 1) {
      if (trainingMode) {
        showAction(BASIC_ACTIONS[sequence[0]]);
      } else {
        const result = onBasicAction?.(sequence[0]);
        showAction(result?.message ?? BASIC_ACTIONS[sequence[0]]);
      }
    } else {
      const skill = typeof findSkill === "function" ? findSkill(sequence) : null;
      if (skill) {
        const masteryRequired = Math.max(0, Math.floor(Number(skill.masteryRequired) || 0));
        if (currentMastery < masteryRequired) {
          showAction(`ПРИЁМ ЗАКРЫТ: ${skill.name} · НУЖНО ${masteryRequired} МАСТ.`);
        } else {
          const activationResult = onSkillActivate ? onSkillActivate(skill) : true;
          const activated =
            typeof activationResult === "object"
              ? activationResult?.activated !== false
              : Boolean(activationResult);

          if (activated) {
            if (trainingMode) {
              showAction(`ТРЕНИРОВКА: ${skill.name}!`);
            } else if (activationResult?.unlockedSkill) {
              showAction(`НОВЫЙ ПРИЁМ: ${activationResult.unlockedSkill.name} ОТКРЫТ!`);
            } else {
              showAction(`НАВЫК: ${skill.name}! −${skill.staminaCost} ВЫН.`);
            }
          } else {
            showAction("НЕДОСТАТОЧНО ВЫНОСЛИВОСТИ!");
          }
        }
      } else if (sequence.length > 1) {
        showAction(`КОМБИНАЦИЯ «${weaponLabel}» НЕ РАСПОЗНАНА`);
      }
    }

    comboSequenceRef.current = [];
    setComboSequence([]);
  }

  resolveComboRef.current = resolveCombo;

  function startComboTimer() {
    if (comboTimerRef.current !== null) return;

    setComboTimerKey((key) => key + 1);
    comboTimerRef.current = window.setTimeout(() => {
      comboTimerRef.current = null;
      resolveComboRef.current(comboSequenceRef.current);
    }, COMBO_INPUT_TIMEOUT_MS);
  }

  function handleDirection(directionId) {
    if (!canAct || !BASIC_ACTIONS[directionId]) return;

    window.clearTimeout(actionTimerRef.current);
    setActiveAction("");

    const nextSequence = [...comboSequenceRef.current, directionId].slice(-MAX_COMBO_LENGTH);
    comboSequenceRef.current = nextSequence;
    setComboSequence(nextSequence);
    startComboTimer();
  }

  const comboLabel = comboSequence.map((direction) => DIRECTION_SYMBOLS[direction]).join(" ");
  const actionLabel =
    activeAction || (comboSequence.length ? "Ввод комбинации…" : "Выберите направление");

  return (
    <section
      className={`game-view battle-view ${activeAction ? "battle-view--action-active" : ""}`}
      aria-labelledby="battle-title"
    >
      <h1 id="battle-title" className="reference-section-title">
        <span aria-hidden="true">⚔</span> {trainingMode ? "Тренировка" : "Бой"}
      </h1>

      <div
        className="battle-card battle-card--compact battle-card--scene"
        role="status"
        aria-live="assertive"
      >
        {enemyImage ? (
          <img
            className="battle-card__enemy-art"
            src={enemyImage}
            alt={enemyName}
            loading="eager"
            decoding="async"
          />
        ) : null}
        <div className="battle-card__details">
          <span className="battle-card__eyebrow">{trainingMode ? "Цель" : "Противник"}</span>
          <strong className="battle-card__enemy">{enemyName}</strong>
          {enemyMaxHealth > 0 ? (
            <div
              className="battle-enemy-health"
              aria-label={`Здоровье противника ${enemyCurrentHealth} из ${enemyMaxHealth}`}
            >
              <div className="battle-enemy-health__label">
                <span>Жизни</span>
                <strong>
                  {enemyCurrentHealth} / {enemyMaxHealth}
                </strong>
              </div>
              <div className="battle-enemy-health__track">
                <span
                  className="battle-enemy-health__fill"
                  style={{ width: `${enemyHealthPercent}%` }}
                />
              </div>
            </div>
          ) : null}
          <div className="battle-card__divider" aria-hidden="true" />
          <p>
            {trainingMode
              ? "Отрабатывайте известные комбинации без расхода выносливости и без получения мастерства."
              : encounter
                ? encounter.status === "active"
                  ? `${enemyName} преградил путь и напал на героя.`
                  : "Сражение завершено."
                : "Ожидание случайной встречи."}
          </p>
        </div>
      </div>

      {!trainingMode ? <BattleStatus encounter={encounter} onFinish={onFinish} /> : null}

      <div className="battle-controls" aria-label="Боевые элементы управления" hidden={!canAct}>
        <div className="battle-stamina">
          <div className="battle-stamina__label">
            <span>ВЫНОСЛИВОСТЬ</span>
            <strong>
              {currentStamina} / {maxStamina}
            </strong>
          </div>
          <div
            className="battle-stamina__track"
            aria-label={`Выносливость ${currentStamina} из ${maxStamina}`}
          >
            <span className="battle-stamina__fill" style={{ width: `${staminaPercent}%` }} />
          </div>
        </div>

        <div className="battle-action" aria-live="polite">
          <strong>{actionLabel}</strong>
          <span>← удар слева · → удар справа · ↑ блок · ↓ парирование</span>
        </div>

        <div className={`battle-combo ${comboSequence.length ? "is-active" : ""}`}>
          <div className="battle-combo__label">
            <span>КОМБИНАЦИЯ · {weaponLabel}</span>
            <strong>1,5 сек.</strong>
          </div>
          <div className="battle-combo__sequence" role="status" aria-label="Введённая комбинация">
            <span className="sr-only">{comboLabel || "Нет направлений"}</span>
            {Array.from({ length: MAX_COMBO_LENGTH }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className={`battle-combo__slot ${comboSequence[index] ? "is-entered" : ""}`}
              >
                {DIRECTION_SYMBOLS[comboSequence[index]] || "·"}
              </span>
            ))}
          </div>
          <div className="battle-combo__timer" aria-label="Общее время на ввод комбинации">
            {comboSequence.length ? (
              <span
                key={comboTimerKey}
                className="battle-combo__timer-fill"
                style={{ animationDuration: `${COMBO_INPUT_TIMEOUT_MS}ms` }}
              />
            ) : null}
          </div>
        </div>

        <div className="battle-pad" aria-label="Направления боевых комбинаций">
          {directions.map((direction) => (
            <button
              key={direction.id}
              type="button"
              className={`battle-pad__button ${direction.className}`}
              disabled={!canAct}
              aria-label={direction.label}
              onClick={() => handleDirection(direction.id)}
            >
              <span aria-hidden="true">{direction.symbol}</span>
            </button>
          ))}
        </div>

        <details className="battle-history">
          <summary>Правила боя</summary>
          <p className="battle-help">
            {trainingMode
              ? "Тренировка не расходует выносливость и не повышает мастерство."
              : "Обычный удар: 0 ВЫН. · Блок: 1 · Парирование: 2. Все действия выполняются через 1,5 сек. после первого нажатия. Атака снимает защитную стойку."}
          </p>
        </details>

        {onExitTraining ? (
          <button type="button" className="battle-flee" onClick={onExitTraining}>
            Завершить тренировку
          </button>
        ) : onFlee && canAct ? (
          <button type="button" className="battle-flee" onClick={onFlee}>
            Бегство
          </button>
        ) : null}
      </div>
    </section>
  );
}
