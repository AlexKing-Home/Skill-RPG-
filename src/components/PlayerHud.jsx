import { asset } from "../data/assets.js";

export default function PlayerHud({
  nickname,
  level,
  currentHealth,
  maxHealth,
  currentStamina,
  maxStamina,
  progression,
  mode = "default",
  portrait,
  skinId,
  showHealth = false,
  coins = 0,
}) {
  const hpPercent =
    maxHealth > 0 ? Math.min(100, Math.max(0, (currentHealth / maxHealth) * 100)) : 0;
  const staminaPercent =
    maxStamina > 0 ? Math.min(100, Math.max(0, (currentStamina / maxStamina) * 100)) : 0;
  const masteryLabel = `${progression.total} / ${progression.end}`;
  const knownPortrait = /^(male|female)-(swordsman|spearman|assassin|katana|rapier)$/.test(
    skinId ?? "",
  );
  const hudPortrait = knownPortrait
    ? asset(`ui/refresh/portrait-${skinId}.webp`)
    : (portrait ?? asset("ui/refresh/portrait-male-swordsman.webp"));

  return (
    <header
      className={`player-hud fantasy-panel ornate-panel player-hud--portrait player-hud--${mode} ${showHealth ? "player-hud--combat" : ""}`}
    >
      <div className="player-hud__crest" aria-hidden="true">
        <img src={hudPortrait} alt="" />
      </div>
      <div className="player-hud__identity">
        <strong className="player-hud__nickname">{nickname}</strong>
        <span className="player-hud__level">Ур. {level}</span>
        <span className="player-hud__coins">
          <img src={asset("ui/refresh/hud-coin.webp")} alt="" /> {coins.toLocaleString("ru-RU")}
        </span>
      </div>

      <div className="player-hud__resources">
        {showHealth && (
          <div className="hud-resource hud-resource--hp">
            <div className="hud-resource__label">
              <span>
                <img
                  className="hud-resource__icon"
                  src={asset("ui/refresh/hud-health.webp")}
                  alt=""
                />{" "}
                ЖИЗНИ
              </span>
              <strong>
                {currentHealth} / {maxHealth}
              </strong>
            </div>
            <div
              className="hud-resource__track"
              aria-label={`Здоровье ${currentHealth} из ${maxHealth}`}
            >
              <span
                className="hud-resource__fill hud-resource__fill--hp"
                style={{ width: `${hpPercent}%` }}
              />
            </div>
          </div>
        )}
        <div className="hud-resource hud-resource--exp">
          <div className="hud-resource__label">
            <span>
              <img
                className="hud-resource__icon"
                src={asset("ui/refresh/hud-mastery.webp")}
                alt=""
              />{" "}
              МАСТЕРСТВО
            </span>
            <strong>{masteryLabel}</strong>
          </div>
          <div className="hud-resource__track" aria-label={`Мастерство ${masteryLabel}`}>
            <span
              className="hud-resource__fill hud-resource__fill--exp"
              style={{ width: `${progression.percent}%` }}
            />
          </div>
        </div>

        <div className="hud-resource hud-resource--stamina">
          <div className="hud-resource__label">
            <span>
              <img
                className="hud-resource__icon"
                src={asset("ui/refresh/hud-stamina.webp")}
                alt=""
              />{" "}
              ВЫНОСЛИВОСТЬ
            </span>
            <strong>
              {currentStamina} / {maxStamina}
            </strong>
          </div>
          <div
            className="hud-resource__track"
            aria-label={`Выносливость ${currentStamina} из ${maxStamina}`}
          >
            <span
              className="hud-resource__fill hud-resource__fill--stamina"
              style={{ width: `${staminaPercent}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
