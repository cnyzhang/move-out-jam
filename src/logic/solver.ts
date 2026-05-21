import { directions, gridSize } from "../constants";
import type { GateDefinition, LevelDefinition } from "../types";
import { cellKey, exitMatchesVan } from "./rules";

type VirtualVan = {
  x: number;
  y: number;
  removed: boolean;
};

function serialize(vans: VirtualVan[]): string {
  return vans.map((van) => (van.removed ? "X" : `${van.x},${van.y}`)).join("|");
}

function getOpenGateIds(gates: GateDefinition[] | undefined, vans: VirtualVan[], level: LevelDefinition): Set<string> {
  const open = new Set<string>();
  if (!gates) return open;

  for (const gate of gates) {
    const unlockColorStillOnBoard = vans.some((van, index) => {
      if (van.removed) return false;
      return level.vans[index].color.toLowerCase() === gate.unlockColor.toLowerCase();
    });
    if (!unlockColorStillOnBoard) open.add(gate.id);
  }
  return open;
}

function simulateMove(level: LevelDefinition, blockersSet: Set<string>, vans: VirtualVan[], index: number): VirtualVan[] | null {
  const current = vans[index];
  if (!current || current.removed) return null;

  const occupied = new Set(blockersSet);
  for (let i = 0; i < vans.length; i += 1) {
    if (i === index || vans[i].removed) continue;
    occupied.add(cellKey(vans[i].x, vans[i].y));
  }
  const openGateIds = getOpenGateIds(level.gates, vans, level);
  for (const gate of level.gates ?? []) {
    if (!openGateIds.has(gate.id)) occupied.add(cellKey(gate.x, gate.y));
  }

  const def = level.vans[index];
  const dir = directions[def.dir];
  const exit = level.exits.find((candidate) => exitMatchesVan(candidate, { ...def, x: current.x, y: current.y }));
  let x = current.x;
  let y = current.y;
  let lastOpen = { x, y };
  let canExit = false;

  while (true) {
    const nx = x + dir.x;
    const ny = y + dir.y;
    const outOfBounds = nx < 0 || nx >= gridSize || ny < 0 || ny >= gridSize;

    if (outOfBounds) {
      canExit = Boolean(exit);
      break;
    }

    if (occupied.has(cellKey(nx, ny))) {
      break;
    }

    x = nx;
    y = ny;
    lastOpen = { x, y };
  }

  const moved = lastOpen.x !== current.x || lastOpen.y !== current.y;
  if (!moved && !canExit) return null;

  const next = vans.map((van) => ({ ...van }));
  next[index].x = lastOpen.x;
  next[index].y = lastOpen.y;
  if (canExit) {
    next[index].removed = true;
  }
  return next;
}

export function findSolutionPath(level: LevelDefinition, blockersSet: Set<string>, currentVans: VirtualVan[]): number[] | null {
  const start = currentVans.map((van) => ({ ...van }));
  const startKey = serialize(start);
  const queue: VirtualVan[][] = [start];
  const seen = new Set([startKey]);
  const parent = new Map<string, { prevKey: string; moveIndex: number }>();

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    const currentKey = serialize(current);

    if (current.every((van) => van.removed)) {
      const path: number[] = [];
      let key = currentKey;
      while (parent.has(key)) {
        const step = parent.get(key);
        if (!step) break;
        path.push(step.moveIndex);
        key = step.prevKey;
      }
      path.reverse();
      return path;
    }

    for (let i = 0; i < current.length; i += 1) {
      const next = simulateMove(level, blockersSet, current, i);
      if (!next) continue;

      const nextKey = serialize(next);
      if (seen.has(nextKey)) continue;

      seen.add(nextKey);
      parent.set(nextKey, { prevKey: currentKey, moveIndex: i });
      queue.push(next);
    }
  }

  return null;
}

export function validateLevel(level: LevelDefinition): boolean {
  const blockersSet = new Set(level.blockers.map((blocker) => cellKey(blocker.x, blocker.y)));
  const start = level.vans.map((van) => ({ x: van.x, y: van.y, removed: false }));
  return Boolean(findSolutionPath(level, blockersSet, start));
}
