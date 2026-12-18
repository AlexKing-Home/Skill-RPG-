import ItemArt from "./ItemArt.jsx";
import { getCreationClassInfo } from "../data/creationClassInfo.js";

const weaponLabels = { katana: "Катана", rapier: "Рапира" };

export default function SkinCard({ skin, selected, onSelect }) {
  const { weapon } = getCreationClassInfo(skin);
  return (
    <button
      type="button"
      className={`skin-card creation-choice ${selected ? "skin-card--selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Выбрать класс ${skin.name}`}
      data-class-id={skin.classId}
    >
      <span className="creation-choice__heading">
        <span className="creation-choice__sigil" aria-hidden="true">
          <ItemArt item={weapon} />
        </span>
        <span className="creation-choice__name">{skin.name}</span>
        {weaponLabels[skin.classId] && (
          <span className="creation-choice__weapon">{weaponLabels[skin.classId]}</span>
        )}
      </span>
      <span className="creation-choice__portrait">
        <img
          className="skin-card__image"
          src={skin.image}
          alt={skin.name}
          draggable="false"
          loading="eager"
        />
      </span>
      <span className="creation-choice__footer">{selected ? "✓ Выбрано" : "Выбрать"}</span>
    </button>
  );
}
