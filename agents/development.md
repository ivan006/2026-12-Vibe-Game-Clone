# development.md

## Overview

The user calls this project a **Team Buddies browser clone**. The goal is a browser-based squad action and strategy game with crate stacking, construction, team control and combat. Use original code and assets.

The project lives in `%USERPROFILE%\Documents\Github\2026-12-Vibe-Game-Clone\game`. “Tea Buddies” is the game title. Its three-crate delivery mission tests movement, carrying and camera framing. Squad AI, construction and combat are still unimplemented.

## Coding framework

Babylon.js 8, TypeScript, Vite and Node 22. No emulator or Blender needed.

## How to write game code

Keep the entry point small. Separate systems by responsibility. Simulate at 60 Hz. Update demo and test routes together when layouts change. Keep these guides current.

## Launching the game and checking your work

From the game folder, run `npm.cmd ci` if dependencies are missing. Use `Play.cmd` or `npm.cmd run dev -- --host 127.0.0.1 --port 5189 --strictPort`.

- [Play](http://127.0.0.1:5189/) or [show the visible demo](http://127.0.0.1:5189/?watch=1). P pauses the demo. Movement takes over. Let the user interrupt.
- WASD/arrows move, Space jumps, E interacts, M maps, ? shows controls, F opens camera tuning, R restarts.
- Run `npm.cmd test`, `npm.cmd run build` and `npm.cmd run smoke`. The headless Edge check expects 3/3, then prints 0/3 on restart. Inspect `preview.png` and `overview.png`.

## Overview of files made so far

- `main.ts` runs the loop. `index.html` and `hud.css` hold the HUD. `smoke.mjs` tests deliveries.
- In `src/`, `render.ts` provides shared drawing tools.
- `terrain.ts`, `landscape.ts`, `textures.ts`, `scenery.ts` build the world.
- `runner.ts`, `movement.ts`, `controls.ts` handle character, physics, input and demo.
- `mission.ts` currently runs the temporary delivery test.
- `camera.ts` follows the player. `framing.ts` owns the camera defaults and sliders.

## World editor

Open World editor from the game or use ?edit&world=1. Three localStorage slots hold arrays of PNG data URLs in terrain, foliage and ground cover order. Slots are local to this browser and origin. Unsaved slots start from Bellwater Reach. Save & play loads ?world=1 (or 2 or 3). The plain URL still loads the original. Export individual layers for backups. Import affects the active layer only. Strict import requires 65 × 65 opaque palette pixels. Optional conversion stretches to the grid and chooses nearest RGB colours, mapping transparency to index zero. Ground cover paints over the original meadow artwork. Keep fixed mission locations reachable. Dense foliage is preserved in storage and sampled down to 256 trees during play.
