export const START_NODE_ID = "swamp";
export const CITY_NODE_ID = "start-city";
export const FLOOR_MAP_VERSION = 3;

export const floorOneNavigation = {
  id: "floor-1",
  name: "Этаж 1",
  nodes: [
    {
      id: CITY_NODE_ID,
      name: "Стартовый город",
      kind: "city",
      x: 24.9,
      y: 29,
      hitbox: { x: 25, y: 26.5, width: 31, height: 18 },
    },
    {
      id: "meadows",
      name: "Луга",
      kind: "meadows",
      x: 51.1,
      y: 31.4,
      hitbox: { x: 51.1, y: 29.5, width: 21, height: 17 },
    },
    {
      id: "forest",
      name: "Лес",
      kind: "forest",
      x: 75.5,
      y: 35.4,
      hitbox: { x: 75.5, y: 33.5, width: 21, height: 18 },
    },
    {
      id: START_NODE_ID,
      name: "Болото",
      kind: "swamp",
      x: 46.4,
      y: 55,
      hitbox: { x: 46.4, y: 51.5, width: 27, height: 22 },
    },
    {
      id: "ruins",
      name: "Руины",
      kind: "ruins",
      x: 24.8,
      y: 68.8,
      hitbox: { x: 23.5, y: 67, width: 26, height: 20 },
    },
    {
      id: "settlement",
      name: "Поселение",
      kind: "settlement",
      x: 75,
      y: 69,
      hitbox: { x: 76, y: 68.5, width: 29, height: 21 },
    },
    {
      id: "dungeon",
      name: "Подземелье",
      kind: "dungeon",
      x: 50.8,
      y: 91.5,
      hitbox: { x: 50.8, y: 89, width: 31, height: 18 },
    },
  ],
  edges: [
    { from: CITY_NODE_ID, to: "meadows", distanceKm: 1.1 },
    { from: CITY_NODE_ID, to: "ruins", distanceKm: 1.7 },
    { from: "meadows", to: START_NODE_ID, distanceKm: 1.2 },
    { from: "forest", to: START_NODE_ID, distanceKm: 1.4 },
    { from: "forest", to: "settlement", distanceKm: 1.3 },
    { from: START_NODE_ID, to: "ruins", distanceKm: 1.2 },
    { from: START_NODE_ID, to: "settlement", distanceKm: 1.4 },
    { from: "ruins", to: "dungeon", distanceKm: 1.6 },
    { from: "settlement", to: "dungeon", distanceKm: 1.5 },
  ],
};

export const legacyNodeAliases = {
  field: "meadows",
};
