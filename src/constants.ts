import type { Direction, GridPoint } from "./types";

export const gridSize = 7;

export const coinEconomy = {
  freeHintsPerLevel: 3,
  hintCost: 50,
  freeUndosPerLevel: 5,
  undoCost: 30,
  baseClearReward: 20,
  starBonus: 10,
} as const;

export const directions: Record<Direction, GridPoint & { arrow: string }> = {
  up: { x: 0, y: -1, arrow: "^" },
  right: { x: 1, y: 0, arrow: ">" },
  down: { x: 0, y: 1, arrow: "v" },
  left: { x: -1, y: 0, arrow: "<" },
};
