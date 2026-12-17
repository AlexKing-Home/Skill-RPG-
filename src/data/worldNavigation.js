import {
  START_NODE_ID,
  floorOneNavigation,
  legacyNodeAliases,
} from "./locations/worldNavigationConfig.js";
export {
  START_NODE_ID,
  CITY_NODE_ID,
  FLOOR_MAP_VERSION,
  floorOneNavigation,
} from "./locations/worldNavigationConfig.js";

export function normalizeNodeId(nodeId) {
  return legacyNodeAliases[nodeId] ?? nodeId;
}

export function getTravelNode(nodeId) {
  const normalized = normalizeNodeId(nodeId);
  return floorOneNavigation.nodes.find((node) => node.id === normalized) ?? null;
}

function neighbors(nodeId) {
  return floorOneNavigation.edges.flatMap((edge) => {
    if (edge.from === nodeId) return [{ id: edge.to, edge }];
    if (edge.to === nodeId) return [{ id: edge.from, edge }];
    return [];
  });
}

export function getTravelRoute(fromId, toId) {
  const start = normalizeNodeId(fromId);
  const target = normalizeNodeId(toId);
  if (!getTravelNode(start) || !getTravelNode(target) || start === target) return null;

  const queue = [{ id: start, distance: 0, path: [start], edges: [] }];
  const best = new Map([[start, 0]]);

  while (queue.length) {
    queue.sort((a, b) => a.distance - b.distance);
    const current = queue.shift();
    if (current.id === target) {
      return {
        from: start,
        to: target,
        nodeIds: current.path,
        edgeKeys: current.edges,
        distanceKm: current.distance,
        travelMs: Math.max(1300, (current.path.length - 1) * 1300),
      };
    }

    for (const next of neighbors(current.id)) {
      const distance = current.distance + next.edge.distanceKm;
      if (distance >= (best.get(next.id) ?? Infinity)) continue;
      best.set(next.id, distance);
      queue.push({
        id: next.id,
        distance,
        path: [...current.path, next.id],
        edges: [...current.edges, `${next.edge.from}-${next.edge.to}`],
      });
    }
  }

  return null;
}

export function locationFromNode(nodeId) {
  const node = getTravelNode(nodeId) ?? getTravelNode(START_NODE_ID);
  return {
    worldName: floorOneNavigation.name,
    areaName: node.name,
    nodeId: node.id,
    x: node.x,
    y: node.y,
  };
}
