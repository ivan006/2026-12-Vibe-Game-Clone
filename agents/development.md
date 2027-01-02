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

Open World editor from the game or use ?edit&world=1. Each slot uses game/public/worlds/world-1, world-2 or world-3 with terrain.png, foliage.png and ground-cover.png. Run Play.cmd locally for file writes. The local Vite endpoint validates palette indices. The first launch at an old browser origin restores legacy browser saves as drafts for untouched starter slots and keeps backups. Existing changed files take priority. Static hosting supports reading and exporting only. Save to disk is the only editor action that writes PNGs. The plain URL still loads the original. Export individual layers for backups. Import affects the active layer only. Strict import requires 65 × 65 opaque palette pixels. Optional conversion stretches to the grid and chooses nearest RGB colours, mapping transparency to index zero. Ground cover paints over the original meadow artwork. Keep fixed mission locations reachable. Dense foliage is preserved in storage and sampled down to 256 trees during play.

World editor opens in the right third of the screen. Simulation pauses while editing. Paint, import and undo update the 3D overview and a browser draft per slot. Play draft, Close or Escape resumes the current session with those edits. Reload from disk discards a draft. Drafts are local to the current browser and address.
WASD or Play resumes the edited world and clears map overview. On launch and resume, a blocked player moves to nearby ground with a clear exit. If there is no safe spawn, paint a clear plain before playing.

Ripple Basin runs independently from ripple-basin.html at the repository root or /ripple-basin.html. Use the Layer Image link in the editor. The tool stores controls separately and exports a 65 × 65 grayscale PNG. Import into Terrain with matching off. It never writes to a world slot directly.
Each layer has independent minimum and maximum levels from 1 to 9. Reset level ranges restores Water 1, Land 2–6 and Mountains 7–9. Ranges may overlap. Water takes priority, then Mountains, then Land. Each has an independent timeline. After smoothing, each cell stays within its assigned range. Raw wave shows both signs for individual layers. Save freezes all three and exports the combined map.
Layer switches pause disabled layers and exclude them from Combined and export. Land rests at level 2, clamped to the selected range. Turning Land off keeps that flat base. Solo previews remain available.
All three layers use the same pixel grid. Only Mountains receives blur after pixelation, before combining.
Pixelate samples each ripple on a centered grid from 65 x 65 to 5 x 5. The sampled mountain ripple fixes the footprint. Inside it, summit heights come from the original 65 x 65 ripple, mapped into the Mountains range before rounding and blur. Summit rounding (default 85%) uses nearby mountain coverage to taper the upper levels. Summit blur then smooths the cap only. Raw wave shows the sampled ripple. Export stays 65 x 65.
The anti-aliasing hint suggests a blur range for the current pixel grid. It never changes the blur setting.
Dot Basin runs directly from dot-basin.html at the repository root. Click to place dots, drag to move, Shift-drag to draw chains and right-click to erase linked groups. Save project keeps editable JSON. Save PNG exports the 65 x 65 terrain for import with colour matching off. No world files are written.
Dot Basin blends dots separately within Water (1), Land (2–6) and Mountains (7–9). Water takes priority over Mountains, then Land. Dual handles change output ranges. Peaks step directly into the mountain range. Solo preview never changes the combined PNG.
Dot Basin peak tools include smooth dots and low/high mountain stamps. Stamps use the bottom or top pair of the Mountains range. Rotate Knoll, Spur or Ridge footprints and Shift-drag chains. Overlaps keep maximum height. Glow adds a one-cell shelf one step above the Land base within its range. Existing dots stay smooth until converted. Generate with mountain stamps is enabled by default.
Stamp Basin is a separate root-level stamp-basin.html editor. Mountains, Mounds and Ponds share six footprints with four orientations. Q/E rotate, F mirrors, Esc prepares a new stamp, Shift-drag lays a chain. Project JSON and browser storage are independent of Dot Basin. PNG always exports all enabled layers at 65 x 65.

Stamp Basin text grids

Run Stamp Basin.cmd with Node installed. Edit stamp-sets/set-1, set-2 or set-3 and click Reload. Restart the launcher after upgrading from PNG stamps. If opening the HTML directly, choose Folder and select the entire stamp-sets directory. Built-in grids are used without a folder. Projects reference the set and slot numbers.

Each set contains mountain-1.txt through mountain-4.txt, mound-1.txt through mound-6.txt and pond-1.txt through pond-3.txt. Use a rectangular grid with 3 to 10 rows and 3 to 10 columns with spaces between digits. Zero leaves terrain untouched. Digits 1 to 9 specify heights directly. Mixed grids can include land alongside a mountain. Old stamp PNGs are ignored.

Each number maps to one vertex. Empty outer rows and columns are unnecessary. Q and E turn 90 degrees. F mirrors. The anchor is the right or lower middle cell for even dimensions. Old diagonal placements snap clockwise to a quarter turn. Size, high peak, offset and range overrides are ignored. PNG is only used for terrain export.
Stamp Basin defaults are Minimal-25 in Set 1, Compact-40 in Set 2 and Detail-52 in Set 3. Each set has an independent copy of the compact stamps. The complete previous sets are in stamp-sets/backups/before-compact-defaults-20270102-085858. Default map reads the selected set from disk. Open previous autosave recalls the old browser draft when available.

Each stamp set stores its starting layout in default-map.json. Default map reads that file for the selected set. Replace it with a saved project to change the layout. The folder selects the set. Startup and switching sets open the corresponding default. Resume set draft restores separate browser edits. The only source for each default is its JSON file. Stamp Basin.cmd loads all three sets automatically. Direct HTML opens the running local editor or shows launcher instructions with an optional offline folder picker. Restart Stamp Basin.cmd after updating the server.
Each active set has four Mountain, six Mound and three Pond text stamps. Width and height each range from 3 to 10 cells inclusive. The previous large stamps and matching editor are archived in stamp-sets/backups/before-size-limit-20270102-091418. Start Stamp Basin.cmd again after changing server versions. The new 25, 40 and 52 group exports match 89.49%, 93.40% and 94.89% of the 4225 reference heights.Only two mountain stamps are permitted per set. Preserve the supplied 4 x 4 and 5 x 4 grids, with zero at the top right of the second. Four mound and three pond stamps remain. Glow is unchanged. Older projects referencing Mountain 3 require the archived editor.
Stamp Basin Glow extends two cells around mountain peaks at one level above base. All solid stamp cells take priority and overlapping glows never stack.
All sets use the same global diamond Glow footprint (Manhattan radius 2). Each stamp retains its own on/off flag.
Stamp Basin supports opt-in Glow on mounds as well as mountains. Set 1 retains 25 groups with updated mounds 1 and 4 and corresponding placements.
Stamp Basin overlaps use the maximum nonzero height across all enabled stamps, including ponds. Glow and base fill only cells without solid pixels.
Balanced uses its own Set 2 mound tiles and 40-group default. Keep stamp edits independent for each candidate.
Mounds 01–06 are independent TXT grids per set. In order they are 10x10 level 5, 6x6 and 7x7 level 4, 4x4 and 5x7 level 6, and 8x8 level 3. Zero is transparent. Layouts with moundSlots=6 use this order.
Margin reveals ten extra cells around the board for stamp anchors (-10 through 74). The exported heightmap remains 65 x 65. Mountain 03 is the supplied 4x4 with transparent corners. Detailed uses 52 groups.
Layout > Map symmetry controls every stamp. Save symmetry once per map (1, 2 or 4). Import older uniform layouts as linked groups and expand mixed legacy copies into independent placements with symmetry 1.
Random map chooses a fresh seed. Use seed repeats generation with the current stamp library, symmetry, base and density. Sparse, Medium and Dense target 64, 100 and 136 placements including linked copies. Generation rejects disconnected walkable regions on the height grid. Project and draft edits leave default-map.json unchanged.
Mountain attraction sets the probability per new ridge segment of extending a range versus attempting a parallel ridge across a valley. Default 60%. When space is constrained the generator can start a fresh range. Use seed regenerates with the current odds.
Mountain 04 is a 3 by 4 thin ridge for connecting attracted peaks. Repelled parallel ranges can place Mound 06 as a low valley floor. Both count toward terrain density and use the global symmetry setting.
Random generation always separates solid mound footprints by at least two cells, including valley mounds and rotational copies. Glow and manual edits are exempt.
Random map and Use seed reread Set 3 default-map.json for stamp frequencies. Set 3 mix targets its total, rounded to full symmetry groups. Other densities scale the same proportions. Seed replay assumes unchanged defaults and stamp files. Spacing and available terrain may require substitutions.
