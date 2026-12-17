import { useState } from "react";
import ItemArt from "./ItemArt.jsx";
import { getCombatProfileForWeapon } from "../data/combatProfiles.js";
import { WEAPON_MASTERY_TYPES } from "../data/skills.js";
import { skins } from "../data/skins.js";
import { EQUIPMENT_SLOTS, createEmptyEquipment } from "../data/equipment.js";

const slotIcons = {
  helmet: "♜",
  chest: "◈",
  cloak: "⌁",
  gloves: "✦",
  pants: "⋈",
  boots: "⌙",
  ring: "○",
  weapon1: "⚔",
  weapon2: "⚔",
};

const stats = [
  { id: "level", label: "Уровень героя" },
  { id: "health", label: "Жизни" },
  { id: "defense", label: "Защита" },
  { id: "attack", label: "Сила атаки" },
];

function CharacterStatIcon({ type }) {
  const commonProps = {
    viewBox: "0 0 24 24",
    width: 20,
    height: 20,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (type === "level") {
    return (
      <svg {...commonProps}>
        <path d="M12 18V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M5 20h14" />
      </svg>
    );
  }

  if (type === "health") {
    return (
      <svg {...commonProps}>
        <path d="M20.8 5.8a5.3 5.3 0 0 0-7.5 0L12 7.1l-1.3-1.3a5.3 5.3 0 0 0-7.5 7.5L12 22l8.8-8.7a5.3 5.3 0 0 0 0-7.5Z" />
      </svg>
    );
  }

  if (type === "defense") {
    return (
      <svg {...commonProps}>
        <path d="M12 3 19 6v5c0 4.6-2.7 8.2-7 10-4.3-1.8-7-5.4-7-10V6l7-3Z" />
        <path d="M9 12.2 11.2 14 15.5 9.5" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="m14.5 4.5 5-1-1 5-9 9-3 1 1-3 9-9Z" />
      <path d="m6.5 17.5-2 2" />
      <path d="m13 7 4 4" />
    </svg>
  );
}

export default function CharacterDetailsView({
  character,
  currentHealth,
  maxHealth,
  level,
  progression,
  currentStamina,
  maxStamina,
  onOpenSkills,
  onOpenStats,
  onUnequip,
}) {
  const [slotMessage, setSlotMessage] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const portrait = skins.find((skin) => skin.id === character.skinId)?.image;
  const equipment = { ...createEmptyEquipment(), ...(character.equipment ?? {}) };
  const weaponType = equipment.weapon1?.weaponType;
  const mastery = character.skillMastery?.[weaponType] ?? 0;
  const weapon = WEAPON_MASTERY_TYPES.find((item) => item.key === weaponType);
  const techniques = weaponType ? (getCombatProfileForWeapon(weaponType).skills ?? []) : [];
  const unlocked = techniques.filter((skill) => mastery >= (skill.masteryRequired ?? 0));

  function handleSlotClick(slot, item) {
    setSelectedSlotId(slot.id);
    setSlotMessage(
      item?.name
        ? `Выбран предмет «${item.name}» в слоте «${slot.label}».`
        : `Слот «${slot.label}» пуст. Выберите подходящий предмет в инвентаре.`,
    );
  }

  const selectedSlot = EQUIPMENT_SLOTS.find(({ id }) => id === selectedSlotId);
  const selectedItem = selectedSlot ? equipment[selectedSlot.id] : null;

  function handleUnequip() {
    if (!selectedSlot || !selectedItem || !onUnequip) return;
    const itemName = selectedItem.name;
    if (onUnequip(selectedSlot.id)) {
      setSlotMessage(`«${itemName}» снят и перемещён в инвентарь.`);
    }
  }

  function statValue(id) {
    if (id === "level") return level;
    if (id === "health") return `${currentHealth} / ${maxHealth}`;
    if (id === "defense") return character.stats.defense;
    return character.stats.attack;
  }

  return (
    <section
      className="character-details character-details--reference"
      aria-label={`Персонаж ${character.nickname}`}
    >
      <div className="equipment-section profile-equipment">
        <div className="equipment-grid">
          <div className="character-summary__portrait-frame">
            <img
              className="character-summary__portrait"
              src={portrait ?? character.skinImage}
              alt={character.skinName}
            />
            <div className="character-portrait-caption">{character.skinName}</div>
          </div>
          {EQUIPMENT_SLOTS.map((slot) => {
            const item = equipment[slot.id];
            return (
              <button
                key={slot.id}
                type="button"
                className={`equipment-slot equipment-slot--${slot.id} ${item ? `rarity-${item.rarity ?? "common"}` : "equipment-slot--empty"}`}
                aria-pressed={selectedSlotId === slot.id}
                onClick={() => handleSlotClick(slot, item)}
                aria-label={`${slot.label}: ${item?.name ?? "пусто"}`}
              >
                <span className="equipment-slot__icon" aria-hidden="true">
                  <ItemArt item={item} slotPreview={slot.id} fallback={slotIcons[slot.id] ?? "◇"} />
                </span>
                <span className="equipment-slot__label">
                  {slot.label}
                  {!item ? " · пусто" : ""}
                </span>
                <strong className="equipment-slot__item">{item?.name ?? "Пусто"}</strong>
              </button>
            );
          })}
        </div>

        {selectedItem && onUnequip ? (
          <div className="equipment-actions">
            <button type="button" className="equipment-action-button" onClick={handleUnequip}>
              Снять
            </button>
          </div>
        ) : null}

        {slotMessage ? (
          <p className="equipment-message" role="status">
            {slotMessage}
          </p>
        ) : null}
      </div>
      <div className="character-overview-panels">
        <div className="character-profile__stats reference-info-panel">
          <h2>Основные характеристики</h2>
          <div className="character-stat-grid">
            {stats.map((stat) => (
              <div key={stat.id} className={`character-stat character-stat--${stat.id}`}>
                <span className="character-stat__icon" aria-hidden="true">
                  <CharacterStatIcon type={stat.id} />
                </span>
                <span>{stat.label}</span>
                <strong>{statValue(stat.id)}</strong>
              </div>
            ))}
          </div>
          <div className="character-overview-row">
            <span>Выносливость</span>
            <strong>
              {currentStamina} / {maxStamina}
            </strong>
          </div>
          <div className="character-overview-row">
            <span>Сила</span>
            <strong>{character.stats.strength ?? 0}</strong>
          </div>
          <div className="character-overview-row">
            <span>Ловкость</span>
            <strong>{character.stats.agility ?? 0}</strong>
          </div>
          <div className="character-overview-row">
            <span>Точность</span>
            <strong>{character.stats.accuracy ?? 0}</strong>
          </div>
          <button type="button" onClick={onOpenStats}>
            Все характеристики ›
          </button>
        </div>
        <div className="character-development">
          <section className="reference-info-panel">
            <h2>Уровень {level}</h2>
            <div className="character-overview-track">
              <span style={{ width: `${progression?.percent ?? 0}%` }} />
            </div>
            <p className="character-progression-label">
              {progression?.total ?? 0} / {progression?.end ?? 100}
            </p>
          </section>
          <section className="reference-info-panel">
            <h2>Мастерство оружия</h2>
            <div className="character-overview-row">
              <span>{weapon?.label ?? "Без оружия"}</span>
              <strong>{mastery} / 1000</strong>
            </div>
            <p className="character-progression-label">
              Открыто приёмов: {unlocked.length} / {techniques.length}
            </p>
          </section>
          <section className="reference-info-panel">
            <h2>Доступные приёмы</h2>
            {unlocked.length ? (
              unlocked.slice(0, 3).map((skill) => (
                <div key={skill.id} className="character-skill-preview">
                  <span aria-hidden="true">⚔</span>
                  {skill.name}
                </div>
              ))
            ) : (
              <p className="character-progression-label">Нет открытых приёмов.</p>
            )}
            <button type="button" onClick={onOpenSkills}>
              Все навыки ›
            </button>
          </section>
        </div>
      </div>
    </section>
  );
}
