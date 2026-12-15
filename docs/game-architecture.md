# Game session architecture

- `CharacterScreen.jsx` renders existing views and binds controller actions; it does not own the game rules or persistence.
- `game/useGameSession.js` coordinates the current session, navigation, timers, and existing save adapter. A successful transition updates the current snapshot, React state, and persistence once; no-op transitions do not write. Timer callbacks use the latest snapshot.
- `game/sessionState.js` initializes the session, derives combat stats and HUD values, and returns patches for battle, progression, equipment, travel, rest, and interactions. It does not import React or storage. Time and random input can be injected for tests.
- `data/` remains the source of combat, mastery, equipment, loot, and world rules.
- `utils/storage.js` remains the save boundary. The save key and schema version are unchanged. Base stats are persisted; equipment bonuses are derived and never written back into base stats.

To add a game action, implement and test its transition first, then connect it in the controller and the view. Keep ephemeral navigation state outside the persisted session. Do not put saving or random reward generation into React render or state updater functions.

This refactor preserves existing gameplay and artwork; save durability improvements are a separate stage.
