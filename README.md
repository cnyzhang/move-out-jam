# Move-Out Jam

Commercial-quality vertical-slice prototype for a mobile-friendly HTML5 puzzle game.

## Current Build

This version moves the prototype toward a real webgame structure:

- Vite + TypeScript project shell
- Modular source under `src/`
- 12 solvable handcrafted levels
- Chapter level rail
- Saved coins and star progress through `localStorage`
- Preview-before-move interaction
- Undo, hint, retry, level-complete flow
- Shared movement rules used by gameplay and solver hints

## Core Loop

Tap a van once to preview its route. Tap it again to move. Vans only travel in their facing direction, rocks never move, and a van can leave only through a matching-color exit.

## Controls

- Click or tap: preview / move a van
- `R`: reset the current board
- `U`: undo
- `H`: hint
- `N`: next level

## Run Locally

This project now expects Node.js and npm.

```powershell
cd D:\OneDrive\ProjectCodes\Games
npm install
npm run dev
```

Then open the local Vite URL printed in the terminal, usually:

`http://127.0.0.1:5173`

## Build

```powershell
npm run build
```

The production output will be generated in `dist/`.

## Source Layout

- `src/data/levels.ts`: level data and metadata
- `src/logic/rules.ts`: shared movement and exit rules
- `src/logic/solver.ts`: solvability and hint solver
- `src/render/canvasRenderer.ts`: canvas rendering
- `src/game.ts`: game state, input, progression, rewards
- `src/main.ts`: app bootstrap

## Validation

A Python solver check was run against the 12-level pack, and all 12 levels are solvable.

Note: this machine currently does not have `npm` available on PATH, so the Vite dev server and TypeScript build could not be run here.
