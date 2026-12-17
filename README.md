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
- `src/data/` — game configuration, progression data, navigation data, skill data, and embedded artwork sources.
- `src/utils/` — persistence and other shared utilities.
- `src/styles/` — consolidated domain styles for theme, foundation, compatibility, navigation, world, character, and dedicated location scenes.
- `src/game-interface.css` and `src/battle.css` — focused styles loaded with the game screen and battle view.
- `scripts/` — repository, CSS architecture, and asset preparation utilities.
- `tests/` — Node-based regression tests for game rules, navigation, locations, interface behavior, and progression.

See `docs/css-architecture.md` before moving or adding styles. Save recovery and portable JSON files are documented in `docs/save-reliability.md`.

## Artwork preparation

Location and enemy artwork is committed directly as WebP in `public/ui/`.
The preparation command `npm run assets:prepare` validates the RIFF/WebP headers and sizes before development, tests, and builds; it no longer writes generated files.

Game balance configuration is organized under `src/data/character`, `src/data/weapons`, `src/data/equipment`, `src/data/combat`, `src/data/enemies` and `src/data/locations`. Existing modules preserve their public exports and implement game rules using those configs.

## Repository hygiene

Tracked empty files are not allowed. `npm run lint` runs ESLint and repository hygiene checks so accidental zero-byte files are caught in CI.

CSS is consolidated into a fixed set of domain stylesheets. `scripts/check-css-architecture.mjs` rejects new ad-hoc legacy override files, unexpected CSS files, missing required domain files, and exact duplicate stylesheets. New styling should be made in the domain that owns the affected interface rather than by adding another numbered or `*-fixes.css` layer.
