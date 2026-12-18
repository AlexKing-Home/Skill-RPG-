// Each slice is a viewport into an unchanged source atlas. The crop is
// implemented by layout, not by re-rendering or baking interactive content.
export default function CreationArtSlice({
  art,
  className = "",
  cover = false,
  alt = "",
  ...rest
}) {
  return (
    <span
      className={`creation-art-slice ${cover ? "creation-art-slice--cover" : ""} ${className}`}
      style={{ "--slice-ratio": art.w / art.h }}
      aria-hidden={!alt || undefined}
      {...rest}
    >
      <span className="creation-art-slice__window">
        <img
          src={art.src}
          alt={alt}
          draggable="false"
          className={alt ? "skin-card__image" : undefined}
          style={{
            "--atlas-width": `${(art.width / art.w) * 100}%`,
            "--atlas-height": `${(art.height / art.h) * 100}%`,
            left: `${(-art.x / art.w) * 100}%`,
            top: `${(-art.y / art.h) * 100}%`,
          }}
        />
      </span>
    </span>
  );
}
