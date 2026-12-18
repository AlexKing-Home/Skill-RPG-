import ItemArt from "./ItemArt.jsx";
import CreationArtSlice from "./CreationArtSlice.jsx";
import { creationArt } from "../data/creationReferenceArt.js";
import { getCreationClassInfo } from "../data/creationClassInfo.js";

const statIcons = { attack: "⚔", defense: "⛨", health: "♥" };

function itemLabel(item) {
  return `${item.name}${item.quantity > 1 ? ` ×${item.quantity}` : ""}`;
}

export default function CreationClassDetails({ skin }) {
  const info = getCreationClassInfo(skin);
  return (
    <aside
      className="creation-detail"
      aria-label="Описание класса"
      aria-live="polite"
      data-class-id={skin.classId}
    >
      <CreationArtSlice art={creationArt.sigil[skin.classId]} className="creation-detail__sigil" />
      <h3 className="creation-detail__name">{skin.name}</h3>
      <CreationArtSlice art={creationArt.divider} className="creation-detail__divider" />
      <p className="creation-detail__description">{info.description}</p>
      <CreationArtSlice art={creationArt.divider} className="creation-detail__divider" />
      <h4 className="creation-detail__heading">Особенности</h4>
      <ul className="creation-detail__stats">
        {info.stats.map(({ key, label, value }) => (
          <li key={key}>
            <span
              className={`creation-detail__stat-icon creation-detail__stat-icon--${key}`}
              aria-hidden="true"
            >
              {statIcons[key]}
            </span>
            <span>{label}</span>
            <strong data-stat={key}>{value}</strong>
          </li>
        ))}
      </ul>
      <CreationArtSlice art={creationArt.divider} className="creation-detail__divider" />
      <h4 className="creation-detail__heading">Стартовое снаряжение</h4>
      <div className="creation-detail__equipment">
        {info.previewItems.map((item) => (
          <div
            key={item.id}
            className="creation-detail__item"
            role="img"
            aria-label={itemLabel(item)}
            title={itemLabel(item)}
            data-item-id={item.id}
          >
            <ItemArt item={item} />
            {item.quantity > 1 ? (
              <span className="creation-detail__quantity">×{item.quantity}</span>
            ) : null}
          </div>
        ))}
      </div>
      <p className="creation-detail__weapon" data-weapon-type={info.weapon.weaponType}>
        {info.weapon.name}
      </p>
      <p className="creation-detail__extras">
        Кожаная одежда, {info.previewItems.find((item) => item.category === "consumable").quantity}{" "}
        зелья, {info.coins} монет.
      </p>
      <CreationArtSlice art={creationArt.frames.detail} className="creation-detail__frame" />
    </aside>
  );
}
