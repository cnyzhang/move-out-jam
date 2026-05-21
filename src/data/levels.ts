import type { Direction, ExitSide, GateDefinition, GridPoint, LevelDefinition, VanDefinition } from "../types";

const handAuthoredLevels: LevelDefinition[] = [
  {
    id: 1,
    title: "Warm-Up Channel",
    chapter: "Harbor Starters",
    difficulty: "tutorial",
    par: 4,
    exits: [
      { side: "top", lane: 2, color: "#ff6b6b" },
      { side: "right", lane: 1, color: "#5cc8ff" },
      { side: "left", lane: 5, color: "#ffd166" },
    ],
    vans: [
      { id: "red-1", x: 2, y: 4, dir: "up", color: "#ff6b6b" },
      { id: "blue-1", x: 2, y: 1, dir: "right", color: "#5cc8ff" },
      { id: "yellow-1", x: 5, y: 5, dir: "left", color: "#ffd166" },
      { id: "red-2", x: 2, y: 5, dir: "up", color: "#ff6b6b" },
    ],
    blockers: [
      { x: 4, y: 2 },
      { x: 5, y: 3 },
      { x: 0, y: 6 },
    ],
    tutorial: "Tap a ship once to preview. Tap it again to sail.",
    hint: "Blue opens the top channel. Send the red ships before the yellow ship.",
  },
  {
    id: 2,
    title: "Split Channel",
    chapter: "Harbor Starters",
    difficulty: "tutorial",
    par: 6,
    exits: [
      { side: "bottom", lane: 1, color: "#8bdf8b" },
      { side: "top", lane: 3, color: "#ff6b6b" },
      { side: "right", lane: 3, color: "#5cc8ff" },
      { side: "right", lane: 4, color: "#5cc8ff" },
    ],
    vans: [
      { id: "blue-1", x: 3, y: 3, dir: "right", color: "#5cc8ff" },
      { id: "red-1", x: 3, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "blue-2", x: 1, y: 4, dir: "right", color: "#5cc8ff" },
      { id: "green-1", x: 1, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "red-2", x: 3, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 1, y: 0, dir: "down", color: "#8bdf8b" },
    ],
    blockers: [
      { x: 5, y: 0 },
      { x: 0, y: 5 },
      { x: 5, y: 6 },
    ],
    tutorial: "Hazards never move. Open channels by choosing the right order.",
    hint: "Clear the first blue channel, then guide the red ships through the center.",
  },
  {
    id: 3,
    title: "Current Cross",
    chapter: "Harbor Starters",
    difficulty: "easy",
    par: 5,
    exits: [
      { side: "top", lane: 1, color: "#ff6b6b" },
      { side: "right", lane: 3, color: "#5cc8ff" },
      { side: "bottom", lane: 5, color: "#8bdf8b" },
      { side: "left", lane: 4, color: "#ffd166" },
    ],
    vans: [
      { id: "blue-1", x: 2, y: 3, dir: "right", color: "#5cc8ff" },
      { id: "red-1", x: 1, y: 4, dir: "up", color: "#ff6b6b" },
      { id: "green-1", x: 5, y: 2, dir: "down", color: "#8bdf8b" },
      { id: "yellow-1", x: 6, y: 4, dir: "left", color: "#ffd166" },
      { id: "red-2", x: 1, y: 6, dir: "up", color: "#ff6b6b" },
    ],
    blockers: [
      { x: 4, y: 1 },
      { x: 3, y: 5 },
      { x: 0, y: 1 },
    ],
    hint: "The center blue ship gives the harbor room to breathe. Then chain the left-side ships.",
  },
  {
    id: 4,
    title: "Last Harbor",
    chapter: "Harbor Starters",
    difficulty: "easy",
    par: 6,
    exits: [
      { side: "left", lane: 1, color: "#ffd166" },
      { side: "right", lane: 2, color: "#5cc8ff" },
      { side: "top", lane: 4, color: "#ff6b6b" },
      { side: "bottom", lane: 3, color: "#8bdf8b" },
    ],
    vans: [
      { id: "yellow-1", x: 3, y: 1, dir: "left", color: "#ffd166" },
      { id: "blue-1", x: 2, y: 2, dir: "right", color: "#5cc8ff" },
      { id: "red-1", x: 4, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "green-1", x: 3, y: 3, dir: "down", color: "#8bdf8b" },
      { id: "red-2", x: 4, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "blue-2", x: 0, y: 2, dir: "right", color: "#5cc8ff" },
    ],
    blockers: [
      { x: 1, y: 0 },
      { x: 6, y: 4 },
      { x: 5, y: 6 },
    ],
    hint: "Open the left channel first. The center green ship is safest after the upper passages clear.",
  },
  {
    id: 5,
    title: "Painted Buoys",
    chapter: "Coastal Loop",
    difficulty: "easy",
    par: 6,
    exits: [
      { side: "top", lane: 0, color: "#ff6b6b" },
      { side: "right", lane: 5, color: "#5cc8ff" },
      { side: "bottom", lane: 2, color: "#8bdf8b" },
      { side: "left", lane: 3, color: "#ffd166" },
    ],
    vans: [
      { id: "yellow-1", x: 4, y: 3, dir: "left", color: "#ffd166" },
      { id: "red-1", x: 0, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "blue-1", x: 1, y: 5, dir: "right", color: "#5cc8ff" },
      { id: "green-1", x: 2, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "red-2", x: 0, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "blue-2", x: 3, y: 5, dir: "right", color: "#5cc8ff" },
    ],
    blockers: [
      { x: 6, y: 0 },
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 1, y: 6 },
    ],
    hint: "The yellow ship starts the board by clearing the middle current.",
  },
  {
    id: 6,
    title: "South Harbor",
    chapter: "Coastal Loop",
    difficulty: "easy",
    par: 7,
    exits: [
      { side: "bottom", lane: 4, color: "#8bdf8b" },
      { side: "right", lane: 0, color: "#5cc8ff" },
      { side: "top", lane: 3, color: "#ff6b6b" },
      { side: "left", lane: 6, color: "#ffd166" },
    ],
    vans: [
      { id: "blue-1", x: 0, y: 0, dir: "right", color: "#5cc8ff" },
      { id: "red-1", x: 3, y: 4, dir: "up", color: "#ff6b6b" },
      { id: "green-1", x: 4, y: 2, dir: "down", color: "#8bdf8b" },
      { id: "yellow-1", x: 5, y: 6, dir: "left", color: "#ffd166" },
      { id: "red-2", x: 3, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 4, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "blue-2", x: 2, y: 0, dir: "right", color: "#5cc8ff" },
    ],
    blockers: [
      { x: 1, y: 2 },
      { x: 5, y: 3 },
      { x: 0, y: 5 },
    ],
    hint: "Blue has the cleanest channel. Use it before compressing the center.",
  },
  {
    id: 7,
    title: "Morning Tide",
    chapter: "Coastal Loop",
    difficulty: "medium",
    par: 7,
    exits: [
      { side: "top", lane: 5, color: "#ff6b6b" },
      { side: "right", lane: 2, color: "#5cc8ff" },
      { side: "bottom", lane: 1, color: "#8bdf8b" },
      { side: "left", lane: 4, color: "#ffd166" },
    ],
    vans: [
      { id: "yellow-1", x: 4, y: 4, dir: "left", color: "#ffd166" },
      { id: "blue-1", x: 2, y: 2, dir: "right", color: "#5cc8ff" },
      { id: "red-1", x: 5, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "green-1", x: 1, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "blue-2", x: 1, y: 2, dir: "right", color: "#5cc8ff" },
      { id: "red-2", x: 5, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 1, y: 0, dir: "down", color: "#8bdf8b" },
    ],
    blockers: [
      { x: 0, y: 0 },
      { x: 3, y: 3 },
      { x: 6, y: 6 },
      { x: 2, y: 5 },
    ],
    hint: "The yellow ship removes pressure from the left side. Then solve the vertical stacks.",
  },
  {
    id: 8,
    title: "Corner Pier",
    chapter: "Coastal Loop",
    difficulty: "medium",
    par: 8,
    exits: [
      { side: "left", lane: 2, color: "#ffd166" },
      { side: "right", lane: 4, color: "#5cc8ff" },
      { side: "top", lane: 1, color: "#ff6b6b" },
      { side: "bottom", lane: 5, color: "#8bdf8b" },
    ],
    vans: [
      { id: "red-1", x: 1, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "yellow-1", x: 6, y: 2, dir: "left", color: "#ffd166" },
      { id: "blue-1", x: 2, y: 4, dir: "right", color: "#5cc8ff" },
      { id: "green-1", x: 5, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "red-2", x: 1, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "blue-2", x: 0, y: 4, dir: "right", color: "#5cc8ff" },
      { id: "green-2", x: 5, y: 0, dir: "down", color: "#8bdf8b" },
      { id: "yellow-2", x: 5, y: 2, dir: "left", color: "#ffd166" },
    ],
    blockers: [
      { x: 3, y: 0 },
      { x: 4, y: 3 },
      { x: 2, y: 6 },
    ],
    hint: "The paired yellow ships are the key. Let them leave before the blue row.",
  },
  {
    id: 9,
    title: "Bridge Channel",
    chapter: "River Harbor",
    difficulty: "medium",
    par: 8,
    exits: [
      { side: "top", lane: 6, color: "#ff6b6b" },
      { side: "right", lane: 1, color: "#5cc8ff" },
      { side: "left", lane: 5, color: "#ffd166" },
      { side: "bottom", lane: 0, color: "#8bdf8b" },
    ],
    vans: [
      { id: "green-1", x: 0, y: 2, dir: "down", color: "#8bdf8b" },
      { id: "blue-1", x: 2, y: 1, dir: "right", color: "#5cc8ff" },
      { id: "yellow-1", x: 4, y: 5, dir: "left", color: "#ffd166" },
      { id: "red-1", x: 6, y: 4, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 0, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "blue-2", x: 1, y: 1, dir: "right", color: "#5cc8ff" },
      { id: "yellow-2", x: 5, y: 5, dir: "left", color: "#ffd166" },
      { id: "red-2", x: 6, y: 6, dir: "up", color: "#ff6b6b" },
    ],
    blockers: [
      { x: 3, y: 2 },
      { x: 2, y: 4 },
      { x: 4, y: 6 },
    ],
    gates: [
      { id: "blue-unlocks-green", x: 0, y: 4, color: "#5cc8ff", unlockColor: "#5cc8ff" },
      { id: "yellow-unlocks-red", x: 6, y: 2, color: "#ffd166", unlockColor: "#ffd166" },
    ],
    hint: "Some channels are locked. Clear blue and yellow ships before the vertical stacks.",
  },
  {
    id: 10,
    title: "Harbor Stack",
    chapter: "River Harbor",
    difficulty: "medium",
    par: 8,
    exits: [
      { side: "bottom", lane: 2, color: "#8bdf8b" },
      { side: "top", lane: 4, color: "#ff6b6b" },
      { side: "right", lane: 6, color: "#5cc8ff" },
      { side: "left", lane: 0, color: "#ffd166" },
    ],
    vans: [
      { id: "yellow-1", x: 4, y: 0, dir: "left", color: "#ffd166" },
      { id: "blue-1", x: 0, y: 6, dir: "right", color: "#5cc8ff" },
      { id: "green-1", x: 2, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "red-1", x: 4, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 2, y: 0, dir: "down", color: "#8bdf8b" },
      { id: "red-2", x: 4, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "blue-2", x: 1, y: 6, dir: "right", color: "#5cc8ff" },
      { id: "yellow-2", x: 5, y: 0, dir: "left", color: "#ffd166" },
    ],
    blockers: [
      { x: 1, y: 3 },
      { x: 5, y: 3 },
      { x: 6, y: 1 },
      { x: 0, y: 5 },
    ],
    gates: [
      { id: "green-unlocks-yellow", x: 1, y: 0, color: "#8bdf8b", unlockColor: "#8bdf8b" },
    ],
    hint: "The top channel is locked. Use green to open yellow, then clear red before the blue row.",
  },
  {
    id: 11,
    title: "Color Convoy",
    chapter: "River Harbor",
    difficulty: "medium",
    par: 9,
    exits: [
      { side: "top", lane: 0, color: "#ff6b6b" },
      { side: "top", lane: 6, color: "#c78bff" },
      { side: "right", lane: 3, color: "#5cc8ff" },
      { side: "bottom", lane: 2, color: "#8bdf8b" },
      { side: "left", lane: 4, color: "#ffd166" },
    ],
    vans: [
      { id: "blue-1", x: 2, y: 3, dir: "right", color: "#5cc8ff" },
      { id: "yellow-1", x: 5, y: 4, dir: "left", color: "#ffd166" },
      { id: "green-1", x: 2, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "red-1", x: 0, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "purple-1", x: 6, y: 6, dir: "up", color: "#c78bff" },
      { id: "blue-2", x: 0, y: 3, dir: "right", color: "#5cc8ff" },
      { id: "green-2", x: 2, y: 0, dir: "down", color: "#8bdf8b" },
      { id: "yellow-2", x: 6, y: 4, dir: "left", color: "#ffd166" },
      { id: "red-2", x: 0, y: 6, dir: "up", color: "#ff6b6b" },
    ],
    blockers: [
      { x: 4, y: 1 },
      { x: 5, y: 2 },
      { x: 3, y: 5 },
    ],
    hint: "Remove the blue row first. It reveals the order for the columns.",
  },
  {
    id: 12,
    title: "Harbor Finale",
    chapter: "River Harbor",
    difficulty: "medium",
    par: 9,
    exits: [
      { side: "left", lane: 6, color: "#ffd166" },
      { side: "right", lane: 0, color: "#5cc8ff" },
      { side: "top", lane: 3, color: "#ff6b6b" },
      { side: "bottom", lane: 4, color: "#8bdf8b" },
      { side: "right", lane: 2, color: "#c78bff" },
    ],
    vans: [
      { id: "blue-1", x: 1, y: 0, dir: "right", color: "#5cc8ff" },
      { id: "purple-1", x: 2, y: 2, dir: "right", color: "#c78bff" },
      { id: "yellow-1", x: 6, y: 6, dir: "left", color: "#ffd166" },
      { id: "red-1", x: 3, y: 5, dir: "up", color: "#ff6b6b" },
      { id: "green-1", x: 4, y: 1, dir: "down", color: "#8bdf8b" },
      { id: "blue-2", x: 0, y: 0, dir: "right", color: "#5cc8ff" },
      { id: "red-2", x: 3, y: 6, dir: "up", color: "#ff6b6b" },
      { id: "green-2", x: 4, y: 0, dir: "down", color: "#8bdf8b" },
      { id: "yellow-2", x: 5, y: 6, dir: "left", color: "#ffd166" },
    ],
    blockers: [
      { x: 1, y: 3 },
      { x: 5, y: 3 },
      { x: 6, y: 1 },
      { x: 0, y: 5 },
    ],
    gates: [
      { id: "blue-unlocks-purple", x: 5, y: 2, color: "#5cc8ff", unlockColor: "#5cc8ff" },
      { id: "purple-unlocks-red", x: 3, y: 3, color: "#c78bff", unlockColor: "#c78bff" },
      { id: "red-unlocks-yellow", x: 4, y: 6, color: "#ff6b6b", unlockColor: "#ff6b6b" },
    ],
    hint: "Unlock chain: green clears water, then blue, purple, red, and yellow finish the harbor.",
  },
];

const oceanColors = {
  red: "#ff6b6b",
  blue: "#5cc8ff",
  green: "#8bdf8b",
  yellow: "#ffd166",
  purple: "#c78bff",
} as const;

type OceanColorName = keyof typeof oceanColors;

type ExitPlan = {
  side: ExitSide;
  lane: number;
  colorName: OceanColorName;
};

const generatedTitles = [
  "Tide Gate",
  "Buoy Bend",
  "Cargo Drift",
  "Foggy Channel",
  "Reef Queue",
  "Pier Switch",
  "North Current",
  "Signal Buoys",
  "Container Wake",
  "Moonlit Dock",
  "Breaker Line",
  "Customs Loop",
  "Anchor Field",
  "Harbor Relay",
  "Storm Window",
  "Bluewater Stack",
  "Tugboat Turn",
  "Coral Pass",
  "Beacon Rush",
  "Deep Port",
  "Narrow Tide",
  "Marina Maze",
  "Coast Guard",
  "Canal Split",
  "Wake Pattern",
  "Lighthouse Row",
  "Open Channel",
  "Dockside Chain",
  "Sea Channel Six",
  "Outer Harbor",
  "Drift Finale",
  "Breaker Finale",
  "Convoy Crown",
  "Port Finale",
  "Ocean Finale",
  "Channel Finale",
  "Tide Master",
  "Harbor Master",
];

function directionForSide(side: ExitSide): Direction {
  if (side === "top") return "up";
  if (side === "bottom") return "down";
  if (side === "left") return "left";
  return "right";
}

function edgePosition(side: ExitSide, lane: number, depth: number): GridPoint {
  if (side === "top") return { x: lane, y: depth };
  if (side === "bottom") return { x: lane, y: 6 - depth };
  if (side === "left") return { x: depth, y: lane };
  return { x: 6 - depth, y: lane };
}

function pathCellsToExit(side: ExitSide, lane: number, start: GridPoint): Set<string> {
  const cells = new Set<string>();
  if (side === "top") {
    for (let y = start.y; y >= 0; y -= 1) cells.add(`${lane},${y}`);
  } else if (side === "bottom") {
    for (let y = start.y; y <= 6; y += 1) cells.add(`${lane},${y}`);
  } else if (side === "left") {
    for (let x = start.x; x >= 0; x -= 1) cells.add(`${x},${lane}`);
  } else {
    for (let x = start.x; x <= 6; x += 1) cells.add(`${x},${lane}`);
  }
  return cells;
}

function createOceanLevel(id: number): LevelDefinition {
  const seed = id - 13;
  const plans: ExitPlan[] = [
    { side: "top", lane: (seed * 2 + 1) % 7, colorName: "red" },
    { side: "right", lane: (seed * 3 + 2) % 7, colorName: "blue" },
    { side: "bottom", lane: (seed * 4 + 3) % 7, colorName: "green" },
    { side: "left", lane: (seed * 5 + 4) % 7, colorName: "yellow" },
  ];

  if (id >= 29) {
    const side: ExitSide = id % 2 === 0 ? "top" : "right";
    const usedLane = plans.find((plan) => plan.side === side)?.lane ?? -1;
    let lane = (seed * 4 + 6) % 7;
    if (lane === usedLane) lane = (lane + 2) % 7;
    plans.push({ side, lane, colorName: "purple" });
  }

  const occupied = new Set<string>();
  const reservedPaths = new Set<string>();
  const vans: VanDefinition[] = [];
  const colorCounts = new Map<OceanColorName, number>();
  const targetShips = id < 21 ? 7 : id < 36 ? 9 : 11;

  for (let pass = 0; pass < 4 && vans.length < targetShips; pass += 1) {
    for (const plan of plans) {
      if (vans.length >= targetShips) break;
      const depth = pass + ((seed + pass + plan.lane) % 2 === 0 ? 0 : 1);
      if (depth > 5) continue;
      const point = edgePosition(plan.side, plan.lane, depth);
      const key = `${point.x},${point.y}`;
      if (occupied.has(key)) continue;

      occupied.add(key);
      const count = (colorCounts.get(plan.colorName) ?? 0) + 1;
      colorCounts.set(plan.colorName, count);
      vans.push({
        id: `${plan.colorName}-${count}`,
        x: point.x,
        y: point.y,
        dir: directionForSide(plan.side),
        color: oceanColors[plan.colorName],
      });

      for (const cell of pathCellsToExit(plan.side, plan.lane, point)) {
        reservedPaths.add(cell);
      }
    }
  }

  const blockers: GridPoint[] = [];
  const blockerTarget = id < 20 ? 3 : id < 35 ? 4 : 5;
  for (let i = 0; blockers.length < blockerTarget && i < 80; i += 1) {
    const x = (seed * 3 + i * 2 + 1) % 7;
    const y = (seed * 5 + i * 3 + 2) % 7;
    const key = `${x},${y}`;
    if (occupied.has(key) || reservedPaths.has(key)) continue;
    occupied.add(key);
    blockers.push({ x, y });
  }

  const gates: GateDefinition[] = [];
  const includeGeneratedLocks = false;
  if (includeGeneratedLocks && id >= 24 && id % 3 === 0) {
    const lockPlan = plans.find((plan) => plan.colorName === "blue") ?? plans[1];
    const unlockPlan = plans.find((plan) => plan.colorName === "red") ?? plans[0];
    const gatePoint = edgePosition(lockPlan.side, lockPlan.lane, 1);
    const key = `${gatePoint.x},${gatePoint.y}`;
    if (!occupied.has(key)) {
      gates.push({
        id: `${unlockPlan.colorName}-opens-${lockPlan.colorName}-${id}`,
        x: gatePoint.x,
        y: gatePoint.y,
        color: oceanColors[unlockPlan.colorName],
        unlockColor: oceanColors[unlockPlan.colorName],
      });
    }
  }

  return {
    id,
    title: generatedTitles[seed] ?? `Ocean Channel ${id}`,
    chapter: id < 21 ? "Harbor Rush" : id < 35 ? "Open Sea Channels" : "Deepwater Convoy",
    difficulty: id < 18 ? "easy" : "medium",
    par: vans.length,
    exits: plans.map((plan) => ({
      side: plan.side,
      lane: plan.lane,
      color: oceanColors[plan.colorName],
    })),
    vans,
    blockers,
    gates: gates.length > 0 ? gates : undefined,
    hint: gates.length > 0
      ? "Clear the matching colored fleet first to open the buoy lock."
      : "Start with the ships already closest to their colored harbor gates.",
  };
}

const generatedOceanLevels = Array.from({ length: 38 }, (_, index) => createOceanLevel(index + 13));

export const levels: LevelDefinition[] = [...handAuthoredLevels, ...generatedOceanLevels];
