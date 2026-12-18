# Test 10 — safe artwork cleanup

Baseline: Test 9, commit `2c097ce4f503c29ee5075817339a625a3c77df89`.
The permanent checkpoint branch `backup/rpg-2-test9-before-cleanup` retains all
of the pre-cleanup files. No changes were made to main.

## Retired assets

- Unreferenced old public maps, duplicate generic map copy, discarded welcome
  fragments, superseded navigation icons and crest, and six obsolete class
  art variants replaced by the active refresh art.
- 9 obsolete source-art chunk directories and 2 unused embedded swamp art
  modules; the actual current map images are checked-in static WebP files.
- Old source navigation sprite copies; the active five-button atlas remains.
- Historical image enhancement automation which targeted a separate old
  working branch, and the old materializer which recreated unused art.
- CSS for never-rendered four-item character navigation, obsolete welcome
  controls and obsolete map decorations; the current cascade and live
  components remain in place.

## Intentionally retained

- All six currently selectable classes and their active portrait assets.
- Male/female archers, hidden from creation but supported for legacy saves.
- Creation screen and its actual crest/background/skin assets, unchanged.
- Generic location artwork fallback; it can still be rendered if a dedicated
  location is not available.
- All combat, skill, progression, inventory, item, loot, navigation and
  persistence logic. The boar image export now refers to the same approved
  static image that was already shown by the battle view.
- Current floor, location, battle arrow, navigation and equipment artwork;
  no pixel-level modifications to any retained artwork.

The npm asset preparation command now validates the 52 registered static
images rather than generating outdated copies. Tests cover all eight saved
skin identities, active atlases, and the image registry. The original gameplay
and browser regression suites remain in place.
