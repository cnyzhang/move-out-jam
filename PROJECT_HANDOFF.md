# Project Handoff

## Project Summary

This folder contains a `Vite + TypeScript` vertical-slice prototype for a casual puzzle game called `Move-Out Jam`.

Current concept:
- The board is a `7x7` grid.
- Each van can only move in its assigned direction.
- Vans slide until they hit an obstacle or leave the board through a matching-color exit lane.
- Rocks are `immovable`.
- The current build is a mechanic prototype for an `IAA-friendly` puzzle loop, not a production-ready game.

## Current Status

The project has been moved from an earlier 3D experiment into a 2D canvas-based prototype.

Working pieces currently in the repo:
- Canvas-based game board rendering
- 12 handcrafted solvable levels
- Fixed blocker rocks
- Color-matched exits
- Preview-before-move tap flow
- Undo, hint, retry
- Chapter level rail
- Saved stars and coins via `localStorage`
- Level-complete popup overlay
- Shared movement rules and solver logic

Important context:
- The previous version had unclear or unsolvable boards.
- The current level data was adjusted to be solvable under the actual rules.
- This has **not** been fully browser-playtested in this Codex session, so another account should verify the current levels manually after opening the game.

## Files

- [index.html](D:\OneDrive\ProjectCodes\Games\index.html)
  Main HTML shell. Contains HUD, controls copy, canvas, and level-complete overlay markup.

- [styles.css](D:\OneDrive\ProjectCodes\Games\styles.css)
  Visual styling for the page, HUD, popup overlay, and responsive layout.

- [src](D:\OneDrive\ProjectCodes\Games\src)
  Main TypeScript source. Important files:
  - `src/data/levels.ts`: level definitions
  - `src/logic/rules.ts`: movement rules
  - `src/logic/solver.ts`: solver and validation
  - `src/render/canvasRenderer.ts`: canvas drawing
  - `src/game.ts`: state, input, progression, rewards
  - `src/main.ts`: app bootstrap

- [README.md](D:\OneDrive\ProjectCodes\Games\README.md)
  Short run instructions and concept summary.

## How To Run

Install Node.js and npm, then run:

```powershell
cd D:\OneDrive\ProjectCodes\Games
npm install
npm run dev
```

Then open the local Vite URL printed in the terminal, usually `http://127.0.0.1:5173`.

## Core Rules In Code

Implemented across [rules.ts](D:\OneDrive\ProjectCodes\Games\src\logic\rules.ts), [solver.ts](D:\OneDrive\ProjectCodes\Games\src\logic\solver.ts), and [game.ts](D:\OneDrive\ProjectCodes\Games\src\game.ts):

- Vans have:
  - `x`, `y`
  - `dir`
  - `color`
- Exits have:
  - `side`
  - `lane`
  - `color`
- A van can exit only if:
  - its color matches the exit color
  - its movement direction matches that edge
  - its row/column aligns with the exit lane
- Rocks are loaded into `blockersSet` and never move.
- Occupancy is computed from rocks plus all non-removed vans.

## Current Level Notes

The current 12-level pack was checked with a Python solver script, and every level has a valid solution.

## UX Added So Far

- Status text at top-left
- Moved-out counter
- Level number
- Board hints per level
- Selected-van highlight
- Preview route
- Blocked-van feedback
- Level-complete popup with `Retry` and `Next`
- Level rail with saved star markers

## Known Limitations

- No proper title screen
- No sound
- No success particles or juice beyond basic feedback
- Only 12 test levels
- No monetization UI hooks yet
- No level authoring tools
- No automated test runner wired into npm yet

## Recommended Next Steps

Best next work items:

1. Install Node.js/npm and run the Vite dev server
2. Browser playtest all 12 levels on desktop and mobile
3. Add sound hooks and simple success effects
4. Add 8 more levels to reach a 20-level first chapter
5. Add lightweight juice:
   - easing improvements
   - exit streak effect
   - particles
   - sound hooks
6. Add IAA-oriented scaffolding:
   - hint button placeholder
   - rewarded continue placeholder
   - coin economy placeholder

## Suggested Immediate Priorities For Another Codex Account

If another Codex account picks this up, the best order is:

1. Open and play both levels to confirm they are actually solvable in the browser
2. Fix any remaining level-design issues before adding more content
3. Add `path preview + blocked feedback`
4. Add `move counter + popup polish`
5. Add more levels

## Notes On Prior Discussion

- The user originally asked about a 3D browser game.
- The direction changed because for `IAA-first` casual games, a simpler `2D puzzle` was judged to be a better starting point.
- The current project is intentionally lightweight and web-native, with no Unity dependency.

## Handoff Goal

Another Codex account should be able to:
- open the project
- run it locally
- understand the rule set
- verify the current levels
- continue building a proper casual puzzle prototype from this baseline
