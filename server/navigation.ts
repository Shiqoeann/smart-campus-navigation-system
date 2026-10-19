import { CampusNode, CampusEdge, NavigationRoute, NavigationInstruction } from '../src/types';
import { db } from './db';

// Earth radius in meters for Haversine
const EARTH_RADIUS = 6371000;

export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS * c;
}

// Calculate bearing angle between two coordinates
export function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const y = Math.sin(((lon2 - lon1) * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.cos(((lon2 - lon1) * Math.PI) / 180);
  const θ = Math.atan2(y, x);
  return ((θ * 180) / Math.PI + 360) % 360;
}

export function findClosestNode(lat: number, lon: number, nodes?: CampusNode[]): CampusNode | null {
  const nodeList = nodes || db.getNodes();
  if (!nodeList.length) return null;

  let closestNode: CampusNode | null = null;
  let minDistance = Infinity;

  for (const node of nodeList) {
    const dist = haversineDistance(lat, lon, node.latitude, node.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      closestNode = node;
    }
  }

  return closestNode;
}

export function calculateDijkstraRoute(
  startNodeId: number,
  destinationNodeId: number,
  requireAccessible: boolean = false
): NavigationRoute {
  const nodes = db.getNodes();
  const edges = db.getEdges();

  const nodeMap = new Map<number, CampusNode>();
  nodes.forEach(n => nodeMap.set(n.id, n));

  const startNode = nodeMap.get(startNodeId);
  const destNode = nodeMap.get(destinationNodeId);

  if (!startNode || !destNode) {
    return {
      success: false,
      distanceMeters: 0,
      estimatedMinutes: 0,
      pathNodes: [],
      pathCoordinates: [],
      instructions: [],
      isAccessible: requireAccessible,
    };
  }

  if (startNodeId === destinationNodeId) {
    return {
      success: true,
      distanceMeters: 0,
      estimatedMinutes: 0,
      pathNodes: [startNode],
      pathCoordinates: [[startNode.latitude, startNode.longitude]],
      instructions: [
        {
          step: 1,
          text: `You are already at ${destNode.name}.`,
          distanceMeters: 0,
          nodeId: destNode.id,
          coordinates: [destNode.latitude, destNode.longitude],
          iconType: 'destination',
        },
      ],
      isAccessible: true,
    };
  }

  // Build adjacency graph
  const adj = new Map<number, { to: number; weight: number; isStairs: boolean; isAccessible: boolean }[]>();
  nodes.forEach(n => adj.set(n.id, []));

  for (const edge of edges) {
    if (requireAccessible && !edge.isAccessible) {
      continue;
    }

    const weight = edge.distanceMeters;
    adj.get(edge.fromNodeId)?.push({
      to: edge.toNodeId,
      weight,
      isStairs: edge.isStairs,
      isAccessible: edge.isAccessible,
    });

    if (edge.bidirectional) {
      adj.get(edge.toNodeId)?.push({
        to: edge.fromNodeId,
        weight,
        isStairs: edge.isStairs,
        isAccessible: edge.isAccessible,
      });
    }
  }

  // Priority Queue / Dijkstra distances
  const distances = new Map<number, number>();
  const previous = new Map<number, number>();
  const unvisited = new Set<number>();

  nodes.forEach(n => {
    distances.set(n.id, Infinity);
    unvisited.add(n.id);
  });

  distances.set(startNodeId, 0);

  while (unvisited.size > 0) {
    // Find unvisited node with minimum distance
    let current: number | null = null;
    let minD = Infinity;

    for (const nodeId of unvisited) {
      const d = distances.get(nodeId) ?? Infinity;
      if (d < minD) {
        minD = d;
        current = nodeId;
      }
    }

    if (current === null || minD === Infinity) {
      break; // Remaining nodes are unreachable
    }

    if (current === destinationNodeId) {
      break; // Found destination!
    }

    unvisited.delete(current);

    const neighbors = adj.get(current) || [];
    for (const neighbor of neighbors) {
      if (!unvisited.has(neighbor.to)) continue;

      const alt = minD + neighbor.weight;
      if (alt < (distances.get(neighbor.to) ?? Infinity)) {
        distances.set(neighbor.to, alt);
        previous.set(neighbor.to, current);
      }
    }
  }

  const finalDist = distances.get(destinationNodeId);
  if (!finalDist || finalDist === Infinity) {
    // If accessible mode failed, fallback to standard path if allowed
    if (requireAccessible) {
      return calculateDijkstraRoute(startNodeId, destinationNodeId, false);
    }

    return {
      success: false,
      distanceMeters: 0,
      estimatedMinutes: 0,
      pathNodes: [],
      pathCoordinates: [],
      instructions: [
        {
          step: 1,
          text: `No direct connected pathway found between ${startNode.name} and ${destNode.name}.`,
          distanceMeters: 0,
          nodeId: startNode.id,
          coordinates: [startNode.latitude, startNode.longitude],
          iconType: 'start',
        },
      ],
      isAccessible: false,
    };
  }

  // Reconstruct path
  const pathNodeIds: number[] = [];
  let curr: number | undefined = destinationNodeId;
  while (curr !== undefined) {
    pathNodeIds.unshift(curr);
    curr = previous.get(curr);
  }

  const pathNodes = pathNodeIds.map(id => nodeMap.get(id)!).filter(Boolean);
  const pathCoordinates: [number, number][] = pathNodes.map(n => [n.latitude, n.longitude]);

  // Generate Turn-by-Turn Navigation Instructions
  const instructions: NavigationInstruction[] = [];
  let totalDistance = 0;

  for (let i = 0; i < pathNodes.length; i++) {
    const node = pathNodes[i];
    const nextNode = pathNodes[i + 1];

    if (i === 0) {
      // Start step
      const stepDistance = nextNode ? haversineDistance(node.latitude, node.longitude, nextNode.latitude, nextNode.longitude) : 0;
      totalDistance += stepDistance;
      instructions.push({
        step: 1,
        text: `Start at ${node.name} and head towards ${nextNode ? nextNode.name : 'your destination'}.`,
        distanceMeters: Math.round(stepDistance),
        nodeId: node.id,
        coordinates: [node.latitude, node.longitude],
        iconType: 'start',
      });
    } else if (i === pathNodes.length - 1) {
      // Final destination
      instructions.push({
        step: instructions.length + 1,
        text: `Arrive at ${node.name}${node.floorLevel > 1 ? ` on Floor ${node.floorLevel}` : ''}. You have reached your destination.`,
        distanceMeters: 0,
        nodeId: node.id,
        coordinates: [node.latitude, node.longitude],
        iconType: 'destination',
      });
    } else {
      const prevNode = pathNodes[i - 1];
      const stepDistance = nextNode ? haversineDistance(node.latitude, node.longitude, nextNode.latitude, nextNode.longitude) : 0;
      totalDistance += stepDistance;

      // Determine movement type
      let iconType: NavigationInstruction['iconType'] = 'straight';
      let text = `Continue past ${node.name}`;

      if (node.type === 'stairs' || nextNode.type === 'stairs' || node.floorLevel !== nextNode.floorLevel) {
        iconType = 'stairs';
        const floorDiff = nextNode.floorLevel - node.floorLevel;
        text = floorDiff > 0
          ? `Take the stairs up to Floor ${nextNode.floorLevel}`
          : `Take the stairs down to Floor ${nextNode.floorLevel}`;
      } else if (node.type === 'building_entrance') {
        iconType = 'enter_building';
        text = `Enter through ${node.name}`;
      } else {
        const bearing1 = calculateBearing(prevNode.latitude, prevNode.longitude, node.latitude, node.longitude);
        const bearing2 = calculateBearing(node.latitude, node.longitude, nextNode.latitude, nextNode.longitude);
        let angleDiff = (bearing2 - bearing1 + 360) % 360;

        if (angleDiff > 30 && angleDiff < 170) {
          iconType = 'turn_right';
          text = `Turn right at ${node.name} towards ${nextNode.name}`;
        } else if (angleDiff > 190 && angleDiff < 330) {
          iconType = 'turn_left';
          text = `Turn left at ${node.name} towards ${nextNode.name}`;
        } else {
          text = `Proceed straight along the path towards ${nextNode.name}`;
        }
      }

      instructions.push({
        step: instructions.length + 1,
        text,
        distanceMeters: Math.round(stepDistance),
        nodeId: node.id,
        coordinates: [node.latitude, node.longitude],
        iconType,
      });
    }
  }

  // Estimated walking speed: ~1.2 meters/second (72 meters/minute)
  const walkingSpeedMpm = 72;
  const estimatedMinutes = Math.max(1, Math.round(finalDist / walkingSpeedMpm));

  return {
    success: true,
    distanceMeters: Math.round(finalDist),
    estimatedMinutes,
    pathNodes,
    pathCoordinates,
    instructions,
    isAccessible: requireAccessible,
  };
}
