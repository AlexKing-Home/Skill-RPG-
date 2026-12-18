import CreationArtSlice from "./CreationArtSlice.jsx";
import { creationArt, getCreationPortrait } from "../data/creationReferenceArt.js";

const weaponLabels = { katana: "Катана", rapier: "Рапира" };

export default function SkinCard({ skin, selected, onSelect }) {
  const lower = Boolean(weaponLabels[skin.classId]);
  const frame = lower
    ? selected
      ? "lowerSelected"
      : "lower"
    : selected
      ? "upperSelected"
      : "upper";
  return (
    <button
      type="button"
      className={`skin-card creation-choice ${selected ? "skin-card--selected" : ""}`}
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Выбрать класс ${skin.name}`}
      data-class-id={skin.classId}
      data-skin-id={skin.id}
    >
      <span className="creation-choice__surface">
        <CreationArtSlice
          art={getCreationPortrait(skin.id)}
          className="creation-choice__portrait"
          alt={skin.name}
          cover
        />
        <span className="creation-choice__heading">
          <CreationArtSlice
            art={creationArt.sigil[skin.classId]}
            className="creation-choice__sigil"
          />
          <span className="creation-choice__name">{skin.name}</span>
          {weaponLabels[skin.classId] && (
            <span className="creation-choice__weapon">{weaponLabels[skin.classId]}</span>
          )}
        </span>
        <span className="creation-choice__footer">
          <CreationArtSlice art={creationArt.footer[selected ? "selected" : "normal"]} />
          <span className="creation-sr-only">{selected ? "✓ Выбрано" : "Выбрать"}</span>
        </span>
      </span>
      <CreationArtSlice art={creationArt.frames[frame]} className="creation-choice__frame" />
    </button>
  );
}
