export type Direction = "up" | "right" | "down" | "left";
export type ExitSide = "top" | "right" | "bottom" | "left";
export type Difficulty = "tutorial" | "easy" | "medium";

export interface GridPoint {
  x: number;
  y: number;
}

export interface ExitDefinition {
  side: ExitSide;
  lane: number;
  color: string;
}

export interface VanDefinition extends GridPoint {
  id: string;
  dir: Direction;
  color: string;
}

export interface LevelDefinition {
  id: number;
  title: string;
  chapter: string;
  difficulty: Difficulty;
  par: number;
  exits: ExitDefinition[];
  vans: VanDefinition[];
  blockers: GridPoint[];
  gates?: GateDefinition[];
  tutorial?: string;
  hint: string;
}

export interface GateDefinition extends GridPoint {
  id: string;
  color: string;
  unlockColor: string;
}

export interface FeedbackBurst extends GridPoint {
  color: string;
  age: number;
  duration: number;
}

export interface RuntimeVan extends VanDefinition {
  drawX: number;
  drawY: number;
  targetX: number;
  targetY: number;
  removed: boolean;
  exiting: boolean;
}

export interface MovePreview {
  vanId: string;
  moved: boolean;
  blocked: boolean;
  canExit: boolean;
  exit: ExitDefinition | null;
  targetX: number;
  targetY: number;
}

export interface Snapshot {
  vans: Array<Pick<RuntimeVan, "x" | "y" | "drawX" | "drawY" | "targetX" | "targetY" | "removed">>;
  completed: number;
  moveCount: number;
  selectedId: string;
}

export interface BoardRect {
  x: number;
  y: number;
  size: number;
  cell: number;
}

export type SkinId = "classic" | "neon" | "ice" | "wooden" | "military" | "luxury" | "candy" | "stealth";

export interface ShipSkin {
  id: SkinId;
  name: string;
  description: string;
  price: number;
  premium: boolean;
  rarity: "common" | "rare" | "epic" | "legendary";
  palette: {
    hull?: Record<string, string>;
    container?: Record<string, string[]>;
    funnel?: Record<string, string>;
    cabin?: string;
    deck?: string;
    details?: string;
  };
}

export interface GameState {
  levelIndex: number;
  vans: RuntimeVan[];
  exits: ExitDefinition[];
  blockers: GridPoint[];
  gates: GateDefinition[];
  openGateIds: Set<string>;
  unlockBursts: FeedbackBurst[];
  exitBursts: FeedbackBurst[];
  blockersSet: Set<string>;
  selectedId: string;
  preview: MovePreview | null;
  completed: number;
  moveCount: number;
  boardRect: BoardRect;
  animating: boolean;
  lastTime: number;
  overlayOpen: boolean;
  history: Snapshot[];
  blockedVanId: string;
  blockedFlash: number;
  smokePuffs: FeedbackBurst[];
  coins: number;
  starsByLevel: Record<number, number>;
  equippedSkin: SkinId;
  ownedSkins: SkinId[];
  hintsUsedThisLevel: number;
  undosUsedThisLevel: number;
  unlockingGates: Array<{ id: string; age: number }>;
  shakeAmount: number;
  shimmerAlpha: number;
}
