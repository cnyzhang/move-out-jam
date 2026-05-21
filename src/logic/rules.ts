import { directions, gridSize } from "../constants";
import type { ExitDefinition, GateDefinition, MovePreview, RuntimeVan, VanDefinition } from "../types";

export function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function exitMatchesVan(exit: ExitDefinition, van: Pick<VanDefinition, "x" | "y" | "dir" | "color">): boolean {
  if (exit.color.toLowerCase() !== van.color.toLowerCase()) return false;
  if (van.dir === "up" && exit.side === "top" && exit.lane === van.x) return true;
  if (van.dir === "down" && exit.side === "bottom" && exit.lane === van.x) return true;
  if (van.dir === "left" && exit.side === "left" && exit.lane === van.y) return true;
  if (van.dir === "right" && exit.side === "right" && exit.lane === van.y) return true;
  return false;
}

export function getOpenGateIds(gates: GateDefinition[] | undefined, vans: RuntimeVan[]): Set<string> {
  const open = new Set<string>();
  if (!gates) return open;

  for (const gate of gates) {
    const unlockColorStillOnBoard = vans.some(
      (van) => !van.removed && van.color.toLowerCase() === gate.unlockColor.toLowerCase(),
    );
    if (!unlockColorStillOnBoard) open.add(gate.id);
  }
  return open;
}

export function getOccupancy(
  blockersSet: Set<string>,
  vans: RuntimeVan[],
  excludeId: string,
  gates?: GateDefinition[],
): Set<string> {
  const occupied = new Set(blockersSet);
  for (const van of vans) {
    if (van.removed || van.id === excludeId) continue;
    occupied.add(cellKey(van.x, van.y));
  }
  const openGateIds = getOpenGateIds(gates, vans);
  for (const gate of gates ?? []) {
    if (!openGateIds.has(gate.id)) occupied.add(cellKey(gate.x, gate.y));
  }
  return occupied;
}

export function analyzeMove(
  van: RuntimeVan,
  vans: RuntimeVan[],
  exits: ExitDefinition[],
  blockersSet: Set<string>,
  gates?: GateDefinition[],
): MovePreview {
  const occupied = getOccupancy(blockersSet, vans, van.id, gates);
  const dir = directions[van.dir];
  const exit = exits.find((candidate) => exitMatchesVan(candidate, van)) ?? null;
  let x = van.x;
  let y = van.y;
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

  const moved = lastOpen.x !== van.x || lastOpen.y !== van.y;

  return {
    vanId: van.id,
    moved,
    blocked: !moved && !canExit,
    canExit,
    exit,
    targetX: lastOpen.x,
    targetY: lastOpen.y,
  };
}

export function cloneVan(van: VanDefinition): RuntimeVan {
  return {
    ...van,
    drawX: van.x,
    drawY: van.y,
    targetX: van.x,
    targetY: van.y,
    removed: false,
    exiting: false,
  };
}
