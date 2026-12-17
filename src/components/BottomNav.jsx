import { asset } from "../data/assets.js";

const mainItems = [
  { id: "home", label: "Главная" },
  { id: "tasks", label: "Задания" },
  { id: "map", label: "Карта" },
  { id: "inventory", label: "Инвентарь" },
  { id: "character", label: "Персонаж" },
];

export default function BottomNav({ active, onChange, onHome, locked = false }) {
  function handleItemClick(item) {
    if (locked) return;
    if (item.id === "home") onHome();
    else onChange(item.id);
  }

  return (
    <nav
      className={`bottom-nav bottom-nav--main bottom-nav--active-${active}`}
      aria-label="Основная навигация"
    >
      {mainItems.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`bottom-nav__item ${active === item.id ? "is-active" : ""}`}
          onClick={() => handleItemClick(item)}
          aria-label={item.label}
          aria-pressed={active === item.id}
          aria-disabled={locked}
          disabled={locked}
        >
          <span className="bottom-nav__icon" aria-hidden="true">
            <img
              className="bottom-nav__reference-icon"
              src={asset(`ui/refresh/nav-${item.id}.webp`)}
              alt=""
            />
          </span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
