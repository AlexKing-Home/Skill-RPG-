import { getItemArt } from "../data/itemArt.js";

export default function ItemArt({ item, fallback = "◇" }) {
  const art = getItemArt(item);
  return (
    <span
      className={`item-art${art ? " item-art--atlas" : ""}`}
      style={art ?? undefined}
      aria-hidden="true"
    >
      {!art && fallback}
    </span>
  );
}
