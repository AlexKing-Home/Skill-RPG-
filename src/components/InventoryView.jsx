import { useState } from "react";
import ItemArt from "./ItemArt.jsx";
import {
  isEquippableItem,
  EQUIPMENT_RARITIES,
  canMeetEquipmentRequirements,
} from "../data/equipment.js";
import { getLevelFromSkillMastery } from "../data/progression.js";
import { asset } from "../data/assets.js";

const categories = [
  { id: "all", label: "Все" },
  { id: "weapon", label: "Оружие" },
  { id: "armor", label: "Экипировка" },
  { id: "consumable", label: "Расходники" },
  { id: "material", label: "Материалы" },
  { id: "valuable", label: "Ценности" },
];
const rarityRank = Object.fromEntries(EQUIPMENT_RARITIES.map((r, index) => [r.id, index]));
const statLabels = {
  attack: "Атака",
  defense: "Защита",
  accuracy: "Точность",
  critChancePercent: "Крит. шанс",
  critDamagePercent: "Крит. урон",
  strength: "Сила",
  endurance: "Выносливость",
};
const formatStat = (key, value) =>
  `${value >= 0 ? "+" : ""}${value}${key.endsWith("Percent") ? "%" : ""}`;
const rarity = (item) =>
  item?.rarity && Object.hasOwn(rarityRank, item.rarity) ? item.rarity : "common";

export default function InventoryView({ character, onEquip }) {
  const [message, setMessage] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [category, setCategory] = useState("all");
  const [rarityFilter, setRarityFilter] = useState("all");
  const [sort, setSort] = useState("rarity");
  const [descending, setDescending] = useState(true);
  const [layout, setLayout] = useState("grid");
  const inventory = Array.isArray(character.inventory) ? character.inventory : [];
  const visibleItems = inventory
    .filter(
      (item) =>
        (category === "all" || item.category === category) &&
        (rarityFilter === "all" || rarity(item) === rarityFilter),
    )
    .sort((a, b) => {
      const comparison =
        sort === "name"
          ? a.name.localeCompare(b.name, "ru")
          : sort === "level"
            ? (a.level ?? 0) - (b.level ?? 0)
            : rarityRank[rarity(a)] - rarityRank[rarity(b)];
      return (descending ? -1 : 1) * comparison;
    });
  const selectedItem = visibleItems.find((item) => item.id === selectedId) ?? visibleItems[0];
  const meetsRequirements =
    selectedItem &&
    canMeetEquipmentRequirements(
      selectedItem,
      getLevelFromSkillMastery(character.skillMastery),
      character.skillMastery,
    );
  const stats = Object.entries({ ...selectedItem?.baseStats, ...selectedItem?.bonusStats }).filter(
    ([key, value]) => statLabels[key] && typeof value === "number" && value !== 0,
  );

  function handleEquip(item) {
    if (!onEquip) return;
    if (onEquip(item.id)) {
      setMessage(`«${item.name}» экипирован.`);
      setSelectedId(null);
    } else {
      setMessage("Не выполнены требования к экипировке.");
    }
  }

  return (
    <section
      className="game-view inventory-view inventory-view--reference"
      aria-labelledby="inventory-title"
    >
      <h1 id="inventory-title" className="reference-section-title">
        <span aria-hidden="true">▣</span> Инвентарь
      </h1>
      <div className="inventory-meta">
        <span>Предметов: {inventory.length}</span>
      </div>
      <nav className="inventory-categories" aria-label="Категории инвентаря">
        {categories.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={category === tab.id}
            onClick={() => {
              setCategory(tab.id);
              setSelectedId(null);
              setMessage("");
            }}
          >
            <img src={asset(`ui/refresh/category-${tab.id}.webp`)} alt="" />
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
      <div className="inventory-toolbar">
        <select
          aria-label="Редкость предметов"
          value={rarityFilter}
          onChange={(e) => {
            setRarityFilter(e.target.value);
            setSelectedId(null);
          }}
        >
          <option value="all">Фильтр: Все</option>
          {EQUIPMENT_RARITIES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Сортировка предметов"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="rarity">Редкость</option>
          <option value="level">Уровень</option>
          <option value="name">Название</option>
        </select>
        <button
          type="button"
          aria-label="Изменить порядок сортировки"
          onClick={() => setDescending(!descending)}
        >
          {descending ? "↓" : "↑"}
        </button>
        <button
          type="button"
          aria-label="Вид сеткой"
          aria-pressed={layout === "grid"}
          onClick={() => setLayout("grid")}
        >
          ▦
        </button>
        <button
          type="button"
          aria-label="Вид списком"
          aria-pressed={layout === "list"}
          onClick={() => setLayout("list")}
        >
          ☰
        </button>
      </div>
      <div className={`inventory-list inventory-list--${layout}`}>
        {visibleItems.map((item, index) => (
          <button
            key={`${item.id}-${index}`}
            type="button"
            className={`inventory-tile rarity-${rarity(item)}`}
            aria-pressed={selectedItem === item}
            aria-label={`${item.name}, ${item.rarityLabel ?? "Обычный"}`}
            onClick={() => {
              setSelectedId(item.id);
              setMessage("");
            }}
          >
            <ItemArt item={item} fallback={item.effect?.type === "heal" ? "✚" : "◇"} />
            {item.quantity ? (
              <span className="inventory-tile__quantity">×{item.quantity}</span>
            ) : null}
            <span className="inventory-tile__name">{item.name}</span>
          </button>
        ))}
        {layout === "grid" &&
          Array.from({ length: Math.max(0, 30 - visibleItems.length) }, (_, index) => (
            <span
              className="inventory-tile inventory-tile--empty"
              key={`empty-${index}`}
              aria-hidden="true"
            />
          ))}
        {!visibleItems.length && (
          <p className="inventory-view__empty">В этой категории нет предметов.</p>
        )}
      </div>
      {selectedItem && (
        <article
          className={`inventory-item inventory-item--selected rarity-${rarity(selectedItem)}`}
          aria-labelledby="selected-item-name"
        >
          <div className="inventory-item__primary">
            <div className="inventory-item__identity">
              <ItemArt item={selectedItem} />
              <div className="inventory-item__copy">
                <h2 id="selected-item-name">{selectedItem.name}</h2>
                <p>
                  {selectedItem.typeLabel ||
                    categories.find((tab) => tab.id === selectedItem.category)?.label}
                </p>
                {selectedItem.quantity > 1 && <p>Количество: {selectedItem.quantity}</p>}
                <span className="inventory-item__rarity">
                  {selectedItem.rarityLabel ?? "Обычный"}
                </span>
                {selectedItem.level ? <p>Уровень: {selectedItem.level}</p> : null}
                {selectedItem.durability && (
                  <p>
                    Прочность: {selectedItem.durability.current} / {selectedItem.durability.max}
                  </p>
                )}
              </div>
            </div>
            {selectedItem.requirements && (
              <div className="inventory-item__panel">
                <h3>Требования</h3>
                {selectedItem.requirements.heroLevel != null && (
                  <p>Уровень: {selectedItem.requirements.heroLevel}</p>
                )}
                {selectedItem.requirements.mastery && (
                  <p>
                    Мастерство ({selectedItem.typeLabel}): {selectedItem.requirements.mastery.value}
                  </p>
                )}
                {!meetsRequirements && <p className="inventory-unmet">Требования не выполнены</p>}
              </div>
            )}
          </div>
          <div className="inventory-item__secondary">
            {(stats.length > 0 || selectedItem.effect?.type === "heal") && (
              <div className="inventory-item__panel">
                <h3>Характеристики</h3>
                {stats.map(([key, value]) => (
                  <div className="inventory-item__stat" key={key}>
                    <span>{statLabels[key]}</span>
                    <strong>{formatStat(key, value)}</strong>
                  </div>
                ))}
                {selectedItem.effect?.type === "heal" && (
                  <p>Восстанавливает {selectedItem.effect.amount} ед. здоровья.</p>
                )}
              </div>
            )}
            {selectedItem.specialEffect && (
              <div className="inventory-item__panel">
                <h3>Особый эффект</h3>
                <p>{selectedItem.specialEffect}</p>
              </div>
            )}
          </div>
          {isEquippableItem(selectedItem) && onEquip && (
            <button
              type="button"
              className="inventory-equip-button"
              disabled={!meetsRequirements}
              onClick={() => handleEquip(selectedItem)}
            >
              Надеть
            </button>
          )}
        </article>
      )}
      {message && (
        <p className="inventory-message" role="status">
          {message}
        </p>
      )}
      {character.lastLoot && (
        <details className="inventory-loot-note">
          <summary>Последняя добыча: {character.lastLoot.enemyName}</summary>
          <span>Монеты: +{character.lastLoot.coins}</span>
          <span>
            {character.lastLoot.items.length
              ? character.lastLoot.items
                  .map((item) =>
                    item.stackable ? `${item.name} ×${item.quantity ?? 1}` : item.name,
                  )
                  .join(", ")
              : "Предметов не выпало."}
          </span>
        </details>
      )}
    </section>
  );
}
