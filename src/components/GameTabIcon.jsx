const shapes = {
  map: "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5zm6-2v16m6-14v16",
  location: "M12 21s6-5.8 6-11a6 6 0 1 0-12 0c0 5.2 6 11 6 11zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  battle: "M3 3l2 5 11 11m-2 1 6-6m-2 4 3 3M21 3l-2 5-11 11m2 1-6-6m2 4-3 3",
  character: "M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0Zm-4 14v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2Z",
};

export default function GameTabIcon({ id }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={shapes[id]} />
    </svg>
  );
}
