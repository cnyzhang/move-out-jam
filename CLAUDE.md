# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this directory.

## Overview

Move-Out Jam — a 2D HTML5 sliding-block puzzle game. Vite + TypeScript, zero runtime dependencies. 7×7 grid; colored vans slide in their assigned direction until blocked; goal is to exit all vans through color-matched exits. 50 levels (12 handcrafted, 38 procedurally generated). Canvas rendering with a nautical theme.

## Commands

```powershell
npm install
npm run dev       # Vite dev server at http://127.0.0.1:5173
npm run build     # tsc --noEmit type-check then vite build → dist/
```

No test runner, linter, or formatter is configured.

## Architecture

`main.ts` creates `MoveOutJamGame`, wires DOM elements by ID, calls `start()`. Everything flows through `game.ts`:

1. **`src/game.ts`** — owns `GameState` (single mutable state object). Orchestrates: input → preview → execute → animate loop. Handles undo (snapshot stack), hints (delegates to solver), shop, overlays, save/load.
2. **`src/logic/rules.ts`** — pure functions shared by gameplay and solver. `analyzeMove()` computes where a van stops given blockers, other vans, and closed gates. `exitMatchesVan()` checks color + direction + lane alignment. `getOccupancy()` builds the blocked-cell set.
3. **`src/logic/solver.ts`** — BFS solver. `findSolutionPath()` returns an array of van indices (the move sequence) or null. Uses plain `{x, y, removed}` objects, not `RuntimeVan`. State serialized as a string for the `seen` set.
4. **`src/render/canvasRenderer.ts`** — draws board tiles, exits, blockers, gates, ships (hulls/cabins/funnels/cargo/portholes), smoke, preview lines, burst effects. Handles resize + DPR scaling.
5. **`src/data/levels.ts`** — 12 handcrafted levels (gates on 9–12) + 38 `createOceanLevel()` procedurally generated levels.
6. **`src/audio.ts`** — Web Audio API synthesis, no audio files. All functions try/catch-guarded.
7. **`src/storage.ts`** — JSON save to `localStorage` key `move-out-jam-save-v1`. Stores coins, stars per level, owned/equipped skin.
8. **`src/ads.ts`** — `AdProvider` interface with `PlaceholderAdProvider` for dev (always grants rewards after 800ms).

## Key types (`src/types.ts`)

- `GameState` — single mutable state bag on `MoveOutJamGame.state`. Includes vans, exits, blockers, gates, animation fields, UI state.
- `RuntimeVan` — extends `VanDefinition` with `drawX`/`drawY`/`targetX`/`targetY`/`removed`/`exiting` for interpolation.
- `MovePreview` — `analyzeMove()` return: `{ vanId, moved, blocked, canExit, exit, targetX, targetY }`.
- `Snapshot` — undo checkpoint: serialized van positions + `completed`/`moveCount`/`selectedId`.
- `GateDefinition` — `{ id, x, y, color, unlockColor }`. A gate blocks its cell until all vans of `unlockColor` are removed.

## Gate mechanic (levels 9–12)

Gates are colored buoys occupying a cell. A gate unlocks when every van of its `unlockColor` has exited — the cell then becomes passable. This creates dependency chains (e.g., level 12: blue → purple → red → yellow).

The solver and game both recompute gate state after each exit via `getOpenGateIds()`: check if any vans of the unlock color remain on board → if none, the gate is open.

## Undo system

`snapshotState()` captures positions before each move → pushed onto `history[]`. Undo pops and calls `applySnapshot()` which rewrites all van positions and recalculates gate state. Extra undos beyond the free limit (5) cost coins (30) or trigger a rewarded ad.

## Page layout

Three zones, no fixed-position overlap:

- **HUD** — fixed top bar: brand pill + glassmorphism status panel (status, score, level, moves, coins)
- **Game shell** — flex column: `<canvas>` → `.action-bar` (5 round icon pills) → `.key-hints` (subtle `<kbd>` labels) → `.chapter-rail` (collapsible level grid)
- **Overlays** — level-complete (`z-index: 5`), tutorial (`z-index: 10`), shop (`z-index: 100`)

## Level validation

All 50 levels are solver-verified. To re-validate, write a script that calls `findSolutionPath()` for each level and replays the move sequence checking gate occupancy at each step. The solver BFS finds the shortest path — if it returns N moves, that level's par should be ≥ N.
