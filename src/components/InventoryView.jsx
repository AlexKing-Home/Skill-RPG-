import { useState } from "react";
import ItemArt from "./ItemArt.jsx";
import { isEquippableItem } from "../data/equipment.js";

export default function InventoryView({ character, onEquip }) {
  const [message, setMessage] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const inventory = Array.isArray(character.inventory) ? character.inventory : [];
  const selectedItem = inventory.find((item) => item.id === selectedId) ?? inventory[0];
  const coins = Math.max(0, Math.floor(Number(character.coins) || 0));

  function handleEquip(item) {
    if (!onEquip) return;
    if (onEquip(item.id)) {
      setMessage(`«${item.name}» экипирован.`);
    } else {
      setMessage("Не выполнены требования к экипировке.");
    }
  }

  return (
    <section className="game-view inventory-view" aria-labelledby="inventory-title">
      <span className="game-view__eyebrow">Сумка героя</span>
      <div className="inventory-view__heading">
        <h1 id="inventory-title">Инвентарь</h1>
        <strong className="inventory-view__coins">Монеты: {coins}</strong>
      </div>

      {character.lastLoot ? (
        <div className="inventory-loot-note" role="status">
          <strong>Последняя добыча: {character.lastLoot.enemyName}</strong>
          <span>Монеты: +{character.lastLoot.coins}</span>
          {character.lastLoot.items.length ? (
            <span>
              {character.lastLoot.items
                .map((item) => (item.stackable ? `${item.name} ×${item.quantity ?? 1}` : item.name))
                .join(", ")}
            </span>
          ) : (
            <span>Предметов не выпало.</span>
          )}
        </div>
      ) : null}

      <div className="inventory-list">
        {inventory.length ? (
          inventory.map((item, index) => (
            <button
              key={`${item.id}-${index}`}
              type="button"
              className="inventory-tile"
              aria-pressed={selectedItem === item}
              aria-label={`${item.name}, ${item.rarityLabel ?? "Обычный"}`}
              onClick={() => setSelectedId(item.id)}
            >
              <ItemArt item={item} fallback={item.effect?.type === "heal" ? "✚" : "◇"} />
              {item.quantity ? (
                <span className="inventory-tile__quantity">×{item.quantity}</span>
              ) : null}
              <span className="inventory-tile__name">{item.name}</span>
            </button>
          ))
        ) : (
          <p className="inventory-view__empty">Инвентарь пуст.</p>
        )}
      </div>

      {selectedItem && (
        <article className="inventory-item inventory-item--selected">
          <ItemArt
            item={selectedItem}
            fallback={selectedItem.effect?.type === "heal" ? "✚" : "◇"}
          />
          <div className="inventory-item__copy">
            <span className="inventory-item__rarity">{selectedItem.rarityLabel ?? "Обычный"}</span>
            <h2>{selectedItem.name}</h2>
            {selectedItem.effect?.type === "heal" && (
              <p>Восстанавливает {selectedItem.effect.amount} ед. здоровья.</p>
            )}
            {selectedItem.baseStats?.attack ? <p>Атака: +{selectedItem.baseStats.attack}</p> : null}
            {selectedItem.baseStats?.defense ? (
              <p>Защита: +{selectedItem.baseStats.defense}</p>
            ) : null}
            {selectedItem.level ? <p>Уровень: {selectedItem.level}</p> : null}
            {selectedItem.durability && (
              <p>
                Прочность: {selectedItem.durability.current} / {selectedItem.durability.max}
              </p>
            )}
          </div>
          {isEquippableItem(selectedItem) && onEquip && (
            <button
              type="button"
              className="inventory-equip-button"
              onClick={() => handleEquip(selectedItem)}
            >
              Надеть
            </button>
          )}
        </article>
      )}

      {message ? (
        <p className="inventory-message" role="status">
          {message}
        </p>
      ) : null}
    </section>
  );
}
