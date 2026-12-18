# Skill RPG

Skill RPG is a React + Vite prototype. The game interface and game logic live in React modules; `index.html` is only the Vite mount shell.

## Requirements

- Node.js 22.13 or newer
- npm

## Local development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run format:check
npm run lint
npm test
npm run build
```

Run the complete local verification pipeline with:

```bash
npm run check
```

## Project structure

- `src/App.jsx` — top-level application flow between welcome, character creation, and the game screen.
- `src/screens/` — full application screens.
- `src/components/` — reusable game and interface views.
- `src/game/` — single game-session state, domain transitions, and the React session controller. See `docs/game-architecture.md`.
- `src/data/` — game configuration, progression data, navigation data, skill data, and local artwork paths.
- `src/utils/` — persistence and other shared utilities.
- `src/styles/` — consolidated domain styles for theme, foundation, compatibility, navigation, world, character, and dedicated location scenes.
- `src/game-interface.css` and `src/battle.css` — focused styles loaded with the game screen and battle view.
- `scripts/` — repository, CSS architecture, and asset preparation utilities.
- `tests/` — Node-based regression tests for game rules, navigation, locations, interface behavior, and progression.

See `docs/css-architecture.md` before moving or adding styles. Save recovery and portable JSON files are documented in `docs/save-reliability.md`.

## Artwork preparation

Approved artwork is checked in as static files under `public/ui/refresh/`.
The floor map, creation crest, and generic location fallback have explicit paths
in `public/ui/`; legacy archer saves retain two portraits in `public/skins/`.

```bash
npm run assets:prepare
```

This command validates the registered artwork (including dynamically selected
atlases, category icons and portraits), rejects missing or corrupt images and
byte-identical duplicates, and does not generate or overwrite artwork.
When adding a new asset, register it in `scripts/validate-art.mjs`.

The Test 9 checkpoint contains the retired artwork and implementation:
`backup/rpg-2-test9-before-cleanup` (`2c097ce4f503c29ee5075817339a625a3c77df89`).
See `docs/artwork-cleanup.md` for what was preserved and why.

## Repository hygiene

Tracked empty files are not allowed. `npm run lint` runs ESLint and repository hygiene checks so accidental zero-byte files are caught in CI.

CSS is consolidated into a fixed set of domain stylesheets. `scripts/check-css-architecture.mjs` rejects new ad-hoc legacy override files, unexpected CSS files, missing required domain files, and exact duplicate stylesheets. New styling should be made in the domain that owns the affected interface rather than by adding another numbered or `*-fixes.css` layer.
