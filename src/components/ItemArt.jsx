import { getItemArt } from "../data/itemArt.js";

export default function ItemArt({ item, fallback = "◇", slotPreview }) {
  // An empty slot has a muted category preview only, not a real equipped item.
  const preview =
    !item && slotPreview
      ? slotPreview.startsWith("weapon")
        ? { category: "weapon", weaponType: "oneHanded", rarity: "common" }
        : { category: "armor", slot: slotPreview, rarity: "common" }
      : null;
  const art = getItemArt(item ?? preview);
  return (
    <span
      className={`item-art${art ? " item-art--atlas" : ""}${preview ? " item-art--placeholder" : ""}`}
      style={art ?? undefined}
      aria-hidden="true"
    >
      {!art && fallback}
    </span>
  );
}
