# agent.md — Game bridge

Start here for PCSX-Redux, controls, observation maps and experiment history. Run bridge commands from `game-bridge/` unless a section specifies the repository root.

**Check first.** Run `node redux.mjs status`. If HTTP fails, look for an existing window. Ivan closes Redux. Never launch a second instance. Preserve saves and report when paused. Stop immediately when asked to wait.

**Preferred launch.** With Redux closed, double-click [Quick Slot 1](../game/Start-Redux-Quick-Slot1.cmd). It restores slot 1, runs for one second and pauses. This launcher does not write a save.

**Rotate once.** From paused gameplay, run `node redux.mjs press SELECT 6` followed by `node redux.mjs step 54`. This advances gameplay and leaves Redux paused.

[Setup](#launch-modes) · [Commands](#commands) · [Controls](#emulator-keyboard-controls) · [File locations](#where-the-original-game-and-emulator-files-are) · [GPU](#gpu-diagnostics) · [Paired trials](#paired-trials) · [Observation workflow](#five-stage-observation-workflow) · [Runtime bindings](#runtime-bindings) · [Earlier plan](#earlier-inspection-plan)

## Overview

Team Buddies is the reference for the browser project. Distinguish measured behaviour from visual estimates.

## How to inspect the original

Compare screenshots before and after short inputs. Check scale, framing, routes and which details are painted. Battle Hill was last saved in slot 1. Verify before loading.

## Emulator keyboard controls

**Rotate the gameplay camera with Select (Backspace).** Start (Enter) pauses the game. If Redux itself is paused, keyboard input needs emulation running. From the paused bridge, use `node redux.mjs press SELECT 6` followed by `node redux.mjs step 54` to allow time for the view to settle. These commands advance gameplay and leave Redux paused. Release between taps. Holding Select produced only one sustained change. In a screenshot-free GPU test, taps 9 and 10 repeated the readings at taps 1 and 2. Exact angles are unverified. Run `node select-study.mjs --cycle` to repeat the test and restore the starting snapshot.

| Keyboard | PS1 | Default gameplay action |
|---|---|---|
| Arrows | D-pad | Move or steer |
| Z | Square | Attack or pick up and throw a crate |
| S | Triangle | Switch controlled buddy |
| D | Circle | Walk, open a crate, enter or exit a vehicle, unload a crate |
| X | Cross | Jump, drive forward or keep a plane aloft |
| Q | L1 | Assign buddies while using binoculars |
| A | L2 | Give building orders |
| R | R1 | Strafe. With direction input, turn a tank turret or roll a plane |
| F | R2 | Use binoculars for squad commands |
| Backspace | Select | Rotate the camera |
| Enter | Start | Pause menu |

Source — [JDStuart, Team Buddies guide, Controls](https://gamefaqs.gamespot.com/ps/374591-team-buddies/faqs/14291). Keys reflect Ivan’s Redux pad mapping. W and T are mapped to L3 and R3, with no gameplay action verified.

## Where the original game and emulator files are

Relative to `%USERPROFILE%` on this PC.

- Bridge — `game-bridge/` in this repository. See this guide and ignored `local.json`.
- Emulator — `Documents\Codex\2026-12-30\referenced-chatgpt-conversation-this-is-an\work\redux\pcsx-redux.exe`
- Archive — `Downloads\pcsx-redux-nightly-36290.20261230.17-x64.zip`
- BIOS — `Downloads\bios\scph5501.bin`
- Disc — `Downloads\Team Buddies\Team Buddies (USA)\Team Buddies (USA).cue`. Keep both BIN tracks beside it.

## Bridge setup

Local PCSX-Redux diagnostics using its HTTP server and a Lua handler. Node 22. Run `npm.cmd ci` for image analysis and tests. The launcher and CPU trace need no packages. Run commands here.

## Launch modes

From the repo’s `game` folder, use one launcher at a time. Ivan closes Redux between runs. All use the same interpreter, BIOS and disc without test mode.

- `Start-Redux-Normal.cmd` turns HTTP off and skips the Lua probe.
- `Start-Redux-HTTP.cmd` uses native HTTP for status, pause, resume and screenshots without Lua.
- `Start-Redux-Quick-Slot1.cmd` starts the full bridge, restores slot 1, runs for one second, then pauses and verifies the pause. Close Redux first. No saves are written.
- `Start-Redux-HTTP-And-Lua-Bridge.cmd` adds Lua for controller input, stepping, registers and telemetry.

Redux saves the web-server setting. Use HTTP only on a trusted network. Append `--check` to verify paths and flags without launching.

## Windows setup

1. Copy `local.example.json` to `local.json`. Set absolute paths to your emulator, BIOS and disc. Forward slashes work.
2. Run `node launch.mjs --check` to verify files without starting Redux. Run `node test.mjs` for an offline input test.
3. Check for an existing instance first. If none is open, for a standard boot run `Launch-Redux.cmd`. This copies the probe beside Redux and starts interpreter mode with the web server enabled. Use a trusted network since Redux can listen beyond localhost.

For an existing session, enable the web server and load this folder’s `probe.lua` from the Lua console with `dofile([[C:/full/path/to/probe.lua]])`. Reload it after edits. Set `REDUX_PORT` for a nondefault client port.

## Commands

```powershell
node redux.mjs status
node redux.mjs regs
node redux.mjs caps
node redux.mjs screen
```

Status and screenshots use native HTTP. Screenshots go to ignored `sessions/`. Registers, GPU capability checks and controller commands require the probe. GPU recording is not implemented in the client.

```powershell
node redux.mjs pause
node redux.mjs step 1
node redux.mjs press DOWN 6
node redux.mjs resume
```

Step and press accept 1–600 VSyncs and leave Redux paused. A VSync can repeat a game frame. Use `node redux.mjs stop` to cancel a pending action and release the button. Run only one experiment at a time.

Keep local settings, captures, emulator binaries, BIOS, game images and saves out of Git.


## Passive diagnostics first

Run `node trace.mjs 120` while Redux is running. The Lua probe records up to 600 consecutive VSync samples with no screenshots, controller changes or pauses. The JSON in sessions/ includes PC, 34 register values, guest FPS when supported and last-frame GPU write statistics when available. Passive traces leave GPU logging unchanged. Missing stats are null. Sampling at VSync can repeatedly catch the same interrupt routine. Neither a repeated PC nor zero guest FPS proves a hang.

Optionally append up to eight decimal or hex RAM byte offsets in the first 2 MiB. Values are sampled read-only. Use one trace at a time.

## Optional visual sessions

With Redux paused, run `node observer.mjs 5 NONE:10 RIGHT:30 NONE:10`. This advances gameplay and presses Right. Each phase is divided into intervals of up to five VSyncs. The result stays paused. Open the printed folder's index.html or run `node observer.mjs report sessions/NAME` to reanalyse saved PNGs and session.json. Patch estimates measure screen movement within ±16 pixels per interval. They cannot isolate player movement.

Run `npm.cmd test` offline.

## Local files

Run commands from the repository’s `game-bridge` folder. Offline test fixtures go to `temp/`. Screenshots, traces and observation reports go to `sessions/`. Both folders are ignored by Git. Keep any sessions you want to analyse later. The launcher still deploys its Lua runtime copy next to the external emulator.



## GPU diagnostics

Start paused with manual GPU logging off. Run `node gpu.mjs 12` after loading the updated probe. This enables logging with overdraw for a short no-input step and disables it on exit. A 404 means the probe needs reloading. Pixels counts distinct locations touched and writes includes repeated writes. Null means unavailable. No command dumps are saved.

`node gpu.mjs --vram 12` compares 16-bit video memory words after each single step. Only counts are saved in sessions/. Zero changes can mean repeated values or stale readback. Neither mode proves a freeze.

## Paired trials

Reload the probe first. Start paused with no other probes, controller input or manual logging. Run node pair.mjs 2 RIGHT:12 NONE:8 for an idle control and a matching input sequence sampled every two VSyncs. Each run uses the same temporary snapshot. The bridge restores it at the end. Avoid experiments that write to memory cards. After interruption pause and use node pair.mjs finish before reloading Lua to recover an outstanding snapshot.

Under sessions/pair-*, comparison.json reports the first sampled visual difference, matched-time screen shifts and successive input-frame shifts in pixels. Missing shifts are uncertain. A frame difference can come from any visible object. These are proxies for response timing and camera motion. Compare against an all-NONE pair before attributing changes to input.

With the updated probe, node gpu.mjs 12 also reports byKind pixel writes for polygons, rectangles, lines and transfers. These measure workload. Primitive counts require separate command instrumentation.

## Comparing Tea Buddies with a paused reference

Run node pair.mjs 2 NONE:12 NONE:48, then replace the first NONE with RIGHT and LEFT in separate runs. Confirm the idle control matches. Run node browser-trial.mjs to collect deterministic browser views and a locked camera control. The separate Vite server uses the sibling game dependencies and Edge. It injects the test hook in memory.

Run node compare-views.mjs sessions/BROWSER sessions/RIGHT_PAIR sessions/LEFT_PAIR sessions/views.html using the printed directory names. Keep this self-contained report local. It contains frame images. Select a sample and click two landmarks to measure their separation. The 4:3 reference display and 50 Hz timing are assumptions. At 60 Hz the browser holds input for 14 simulation steps, about 7 ms shorter than the nominal reference press.

The tracker samples three screen bands. Treat missing values as unknown and disagreement as possible parallax. Validate the fixed camera series before interpreting timing. Pixel-write categories are not geometry counts.

## GTE geometry experiment

Run node gte.mjs from the bridge. It uses the Windows emulator path in local.json and an isolated headless interpreter with debugger enabled. No disc, live session or numbered saves are used. Run one experiment at a time. Never load gte-fixture.lua in a game session. It replaces the isolated machine state with a tiny test program. The private runtime is under temp/gte-runtime and results are under sessions/gte-*.

The three execution breakpoints sample before RTPS, between RTPS and RTPT, and after RTPT. CP2C.r holds packed rotation coefficients (12 fractional bits), translation, 16.16 offsets and H. CP2D.r holds signed vertex pairs and the screen FIFO. Read slot 14 after RTPS and slots 12 through 14 after RTPT. The depth FIFO ends at slot 19.

With identity rotation, Z translation 256, H 128 and centre (160,120), (32,16,0) projects to (176,128). The second vertex lands at (144.5,128.5) before snapping. The GTE returns (144,128). The third doubles depth and halves scale. This is a synthetic arithmetic check. It does not identify a game camera, object or mesh. General depths require GTE reciprocal approximation and saturation tests before use.

## Geometry lab

Run node gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.

## OA-001 | Around the bank

The local sandbox is sessions/oa001/sandbox.html. The artifact is a rotatable schematic. Three same-side views support the relationship between a grassy bank and a bending path. Depth, back, slope and walkability are unknown. The Tea Buddies experiment combines a shelf, a painted path and a tree. It does not isolate their effects. Ivan's verdict is stored only in the viewing browser.

The original local baseline is sessions/oa001-before.png. Keep it and the generated sandbox out of Git. With the matching saved scene paused, node hill-check.mjs samples aggregate GTE activity from temporary paired trials. Run node route-test.mjs in the game folder for the demo stages. Run node oa001.mjs in the bridge folder to assemble the local views. The text and metrics in this first study describe its original trials. Review them before replacing evidence.

## Camera observation without images

From paused Redux, run `node select-study.mjs` for idle, repeated taps and held Select. Use `node select-study.mjs --cycle` for ten taps. Uses GPU counters and temporary state only. See [default controls](#emulator-keyboard-controls). Backspace maps to Select. Each tap lasts six refreshes with 54 released. In the tested save, polygon writes at taps 9 and 10 repeated taps 1 and 2. Tap 8 differed from the initial idle reading. Treat this as a workload pattern, not a measured angle or guaranteed return to the starting view.

## Bridge operating notes

From `game-bridge/`, run `node redux.mjs status`. Offline tests write to ignored `temp/`. Captures and traces go to ignored `sessions/`.

- `screen` saves a PNG in ignored `sessions/`. `regs` reads MIPS registers. `caps` checks GPU dump support.
- `pause` before `step 1` or `press DOWN 6`. Both count VSyncs and leave Redux paused. Use `resume` to continue.

Redux HTTP defaults to 127.0.0.1:8080. Override with `REDUX_PORT`. Timed input and inspection use `probe.lua`. From paused with manual logging off, node gpu.mjs 12 requests overdraw stats with the updated probe. Live overdraw verified at 25 guest FPS with writes every other VSync. Zero writes on one tick alone do not indicate a freeze. Use node gpu.mjs --vram 12 to count changed video memory words. Both advance gameplay without input. New byKind fields count pixel writes per category. From paused, node pair.mjs 2 RIGHT:12 NONE:8 compares against idle and restores a temporary snapshot. Check comparison.json for visual onset and estimated background shifts. See [paired trials](#paired-trials) for recovery.

## Five-stage observation workflow

| Stage | Responsibility | Where |
|---|---|---|
| 1. Runtime variables | Redux exposes GTE registers, RAM and GPU packet words. | [Projection probe](projection-probe.lua) and HTTP |
| 2. Observation type map | Select relevant signals for [terrain](../observation-type-maps/terrain.mjs), [projection](../observation-type-maps/projection.mjs) or [motion](../observation-type-maps/motion.mjs). | [Collector](../observation-type-maps/collect.mjs) |
| 3. Observation data | Keep selected raw values and their type for offline reuse. Keep legacy captures, trial scripts and screenshots local too. | Git-ignored `observation-data/<id>/` |
| 4. Observation interpretation map | Decode measured positions, test patterns and generate marker geometry. | [Interpreter](../observation-interpretation-maps/observe.mjs) |
| 5. Observation | A timestamped OBJ with coloured cubes at measured centres. | `observations/`. A scene combines several observation OBJs. |

An observation is the final OBJ. Raw data belongs in stage 3. Keep guesses out of geometry. Keep original game assets separate. Ivan handles staging and commits.

### Scenes and assessments

An observation is a standalone OBJ. A scene is a collection of observations in one OBJ under scenes/. Keep all source OBJs in observations/. Use shared terrain coordinates, one named object per source and OBJ comments for provenance. Keep gaps and uncertain markers visible. An assessment compares a scene with a screenshot at a measured camera pose. Record the source frames, alignment, coverage and unexplained differences separately. The assessment is not part of the scene OBJ.

Pair a scene with a reference PNG in the same folder using exactly the same filename stem. Screenshots stay Git-ignored. SC-001 uses replay tick 18, selected by alignment with RIGHT15.

Run `node observation-interpretation-maps/scene.mjs NewID First.obj Second.obj --screenshot path/to/reference.png` at the repo root with existing filenames. Omit --screenshot and its path for an unpaired scene. Use positive or relative position indices. Untextured points, lines and faces are supported. Source materials are omitted and inline RGB is preserved. Check axes, units and alignment first. Never combine local coordinates from different frames without registration.

SC-001 combines OA-010 terrain, four OA-016 candidate marker observations and OA-013 pivot comparisons. [Field study](../observation-interpretation-maps/field-study.mjs) uses OA-015 RIGHT15 data in terrain coordinates. The terrain is from another trial. The nine yellow lines connect states, not trajectories. Coral markers lack a unique polygon match. Blue and green indicate supported sample points in the moving and stationary groups respectively. Colours require OBJ vertex colour support.

### Offline example

From the repo root with Node 22, use an unused timestamp. This example needs the local OA-006 capture. Both commands refuse to overwrite existing files.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain'
node observation-type-maps/collect.mjs terrain $id observation-data/2026-12-31_18-27-33_OA-006_Height-grid/0.json
node observation-interpretation-maps/observe.mjs "observation-data/$id/terrain.json" $id
```

To reinterpret saved data, repeat only the second command with a fresh output ID. For projection, pass one full GTE frame. For motion, pass three sparse XYZ files in order (idle, Right at 18, Right at 54). Use the corresponding type name and JSON filename. New OBJs embed RGB values. Older OBJs may also have matching MTL files.

For a live frame, call `collect('terrain', [frame], before, after)` with the stop response and RAM snapshots. Persist only its returned JSON in stage 3. The selected packets retain packed screen words. Stage 4 matches them to coordinates. The older OA-007 replay uses previously matched packet data. The default export shows marker cubes. Use --surface for a partial diagnostic mesh with packet evidence. Partial lattices produce only measured markers, with the failed completeness check recorded in the OBJ header.

Run `node observation-interpretation-maps/replay.mjs` to replay local cases OA-004 through OA-007. Missing data is skipped. Run `node --test observation-interpretation-maps/*.test.mjs` for synthetic checks without Redux or local captures.

### OA-010 terrain surface

From the repo root, run the following with an unused timestamp and a local terrain capture containing selected packets or the legacy OA-007 matched rows.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain-surface'
node observation-interpretation-maps/observe.mjs observation-data/2026-12-31_18-30-28_OA-007_Diagonals/match0.json $id --surface
```

The [surface map](../observation-interpretation-maps/surface.mjs) preserves planar quads and complete triangle pairs, shares measured vertices and leaves unsupported cells open. Groups indicate height range per face. OA-007 yielded 196 vertices, 109 quads and 104 triangles. Packet matches establish prepared geometry only. No collision, texture or walkability claims.

## Find a signal again

| Map | Where to look | Result in the original sample |
|---|---|---|
| [Motion](../observation-interpretation-maps/motion.mjs) OA-004 | Compare idle centres with Right at offsets 18 and 54. Match both displacements from idle. | 28 shifted by X −114 then −135, 7 by +21 then 0. Select unresolved. |
| [Projection](../observation-interpretation-maps/projection.mjs) OA-005 | Compare GTE depth, filter to 640 × 238, group by rotation and translation, deduplicate within groups. | 873 samples, zero depth mismatches, 381 distinct in-frame samples in 15 groups. T3 overlapped a canopy. T2 and T4 overlapped a tank. Group numbers change between frames. |
| [Terrain](../observation-interpretation-maps/terrain.mjs) OA-006 | Try projection PC 0x800AF6D8. Keep off-screen points. Verify a complete X/Z lattice with one height per site. Height = −Y. | 25 × 17 sites at spacing 512. Heights 0, 256, 384, 768, 1536, 1792, 2048. |
| [Diagonals](../observation-interpretation-maps/diagonals.mjs) OA-007 | Compare changed GPU packet coordinates against that frame's projected grid. Check all four heights before classifying. | 109 planar quads. 52 bent triangle pairs all joined equal heights, 30 lower and 22 higher than the alternative. |

These are sample results. Equal height and shortest diagonal predict the same choice here. Seek a cell where neither diagonal joins equal heights before deciding which rule applies. No player, camera or terrain storage address has been confirmed.

## Runtime bindings

The [Lua probe](projection-probe.lua) is an optional extension to the bridge probe for debugger plus interpreter sessions. It scans the first 2 MiB for RTPS/RTPT, hooks up to 512 sites and samples only shifted operations. Use the existing emulator management instructions before launching. The base probe alone lacks this handler.

Each row contains PC, signed input X/Y/Z from CP2D 0–5, packed CP2C 0–7 (rotation and translation), CP2C 24–26 (offsets and H), resulting depth and packed screen XY. The post-instruction hook reads CP2D 17–19 and 12–14. A transform can include object motion.

For a new authorized experiment, start paused. Take [snapshotRAM](../observation-interpretation-maps/runtime.mjs) before stepping, POST start to lua/gtecount, step one VSync, POST stop and take the second snapshot. Always POST release in finally. Pass the stop result and both snapshots to interpretFrame. Keep snapshots in memory. A quiet frame can yield no changed coordinates. OA-007 used ten Right ticks before the measured step. The packet check covers only changed 0x34 and 0x3C packets with matching lengths. It does not prove GPU execution.

If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, scene, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.


## OA-008 — Transfer test, unchanged maps

Right 120 ticks, then Down 90 with capture steps between. Both views had zero depth mismatches and 361 sites on a 25 by 17 lattice with an unsampled 8 by 8 corner. The strict grid check rejected both, so interpretFrame skipped diagonals. The diagnostic OBJs show only measured centres. The gap does not establish missing terrain.

Running diagonals separately on local east0.json and south1.json (h plus data.points filtered to terrainPC) gave 57 and 38 equal-height pairs respectively. Two east cells were unresolved. Views overlap. Of 136 south sites beyond OA-006, three had height -256. Fully new cells included 62 planar quads and two bent pairs, both equal-height. Next test partial lattice detection without filling gaps or accepting arbitrary sparse points.

## OA-009 — Camera rotation

One Select tap retained all 425 original terrain sites and added 72. Depth matched before and after. The strict grid check rejected the 497-site view. Check sampling coverage before interpreting gaps. The experiment did not establish an exact rotation angle.

## Earlier inspection plan

This section records the original browser comparison plan. Its time budget and work order applied to that experiment. Follow the current request for new work.

**Decision to make**  Which two changes will make the next Tea Buddies build visibly different during the first ten seconds of play?

Start with framing and terrain composition. The last pass changed movement and the HUD, but the island still felt much the same. Spend up to three hours collecting evidence before returning to the game. Stop earlier if the comparison already identifies two changes we can test.

### What we know

- Two idle runs matched across the sampled frames. Snapshot restoration matched the initial screen and CPU registers.
- In one Right trial sampled every two VSyncs, the first visible difference appeared at tick 6. The background kept shifting after release. We still need to separate camera follow, character travel and animation.
- One active refresh recorded 248,090 pixel writes, including 245,744 from polygons. Those numbers describe coverage. Primitive counts remain unknown.

### Work order

| Time | Task | Evidence required |
|---|---|---|
| 0–25 min | Compare views | Put idle, moving and stopped frames side by side. Preserve display aspect ratio, record any correction, and overlay a toggleable grid. Mark feet, head and nearby landmarks. |
| 25–65 min | Separate motion | Track background patches at several distances, excluding the HUD and runner. Track the runner’s feet independently. Plot both through release and flag disagreement between patches. |
| 65–85 min | Measure framing | Compare runner height as a percentage of picture height, foot position, visible ground above the runner and distance to the nearest route junction in apparent runner heights. Repeat in three views. |
| 85–125 min | Check primitive counts | Check whether the installed Redux build exposes per-frame command counts. Validate triangle, quad and texture classifications against a small original scene with known counts. If validation fails, retain the existing workload breakdown and move on. |
| 125–150 min | Check animation | Mark foot contacts, turn onset and landing on distinct rendered frames. Measure two complete strides where visible. Mark obscured or ambiguous events as unknown. |
| 150–180 min | Verify and hand off | Repeat the strongest finding, run bridge tests and write a one-page comparison with two proposed game changes and a check for each. |

### Repeatable experiment

1. Reuse a paused Redux instance. If needed, use Quick Slot 1 once and wait for auto-pause. Keep numbered saves untouched. Run from the bridge directory.
2. Run `node pair.mjs 2 NONE:12 NONE:8` for the idle control, then `node pair.mjs 2 RIGHT:12 NONE:8` to reproduce the first trial. Reject a mismatched baseline. If idle diverges, report its range before attributing changes to input.
3. Extend the release window until motion settles. Repeat in the opposite direction on clear ground. Record elapsed time using the measured refresh rate. Keep VSync ticks, distinct pictures and browser simulation steps separate.
4. Run the same input durations in Tea Buddies. Record player and camera positions directly in the browser to check the image estimates. Use a stationary camera trial to detect false camera movement.
5. Keep reports and captures in the bridge’s ignored sessions folder. Verify pause, released controls, logging off and restored starting state after each trial.

### How to read the results

Report measured values, estimates and unknowns separately. A background shift can include parallax. Screen distances depend on depth. A single picture cannot establish a world-space slope or field of view. If a point is unclear, mark it by hand or skip it.

### Return to development

For each of the two strongest findings, show the paired frames, the observed difference, one proposed change and how to retest it. First candidates are a more enclosed route through the island and a camera that settles predictably after release. Choose from the evidence. Keep Tea Buddies’ layouts and assets original.

At three hours, document any unresolved questions and resume game work. Reopen the bridge only when a specific design decision needs more evidence.

### OA-001 | Opening route

Keep the original decision above. Use Inspiration Engineering only where it resolves a design question. Can a change to hill placement make the opening route easier to explore without obscuring the first pickup?

- Observe local gameplay and check whether refresh-time projection readings identify a particular hill. Keep captures in ignored sessions. Record unknowns explicitly.
- Represent the visible relationships in an observation OBJ. Label inferred depth, unseen sides and alternate designs separately. Compare the current opening against an original variation in the Observation Sandbox.
- Apply the useful change in Tea Buddies with camera, controls and character scale held fixed. Check sight lines, traversal, all deliveries and restart. Leave preference open for Ivan.
- Stop when the new view and play test answer the question. Keep camera timing a separate experiment.

## OA-011 — Screen projection accuracy

OA-011 compared camera predictions with recorded screen coordinates. Keep screenshots local.

The [camera map](../observation-interpretation-maps/camera.mjs) projects 425 earlier OBJ centres using one measured terrain transform per view and the GTE division routine. Recorded depth and screen XY are withheld until scoring. All 425 coordinates matched in each view, with 127 and 123 inside the frame. Rotation exposed 72 more sites beyond the OBJ. The separate per-input check matched 873 and 914 projection samples. These tests check projection given measured transforms. They do not establish camera movement rules, visibility or pixel colour. OA-009 took screenshots before the sampled steps.

## OA-012 — Non-terrain candidates

Use the entities type with collect.mjs and observe.mjs to create a marker OBJ from a single capture.

[Selection](../observation-type-maps/entities.mjs) keeps 0x800B0360 rows and one terrain reference transform. Other rendering paths remain unexplored. [Interpretation](../observation-interpretation-maps/entities.mjs) checks screen XY and depth, groups by transform and converts pivots and points into terrain space. Link pivots within 512 units transitively as a working hypothesis. At 400 units the tallest tree-like pair separates. Cluster and part numbers are local labels. Only unique exact sets of local coordinates count as matches. No faces or identities are inferred.

In OA-009, 11 of 15 groups repeated after rotation with pivot differences below 1.4 units. C1 and C3 overlapped trees. C2 was mostly outside the picture. C4 overlapped the tank area, with nine groups before and five after. Four unmatched groups cannot be attributed to camera rotation alone. Compare against idle and movement trials.

## OA-013 — Paired movement and packet evidence

[Entity study](../observation-interpretation-maps/entity-study.mjs) compares unique matching local point sets across idle and Right from the same state. Use matched ticks with terrain and entity samples in both trials. Some VSyncs split a frame. At tick 15 all 15 parts matched. Six stayed still. A single yaw of about −44.7° and translation fit C4’s nine pivots within 1.30 units. This supports common movement, not a definitive object ID.

Right tick 15 yielded 33 triangle and 41 quad packet candidates within parts, none spanning parts and 14 ambiguous matches. Only changed screen words in single-polygon packets count. Idle zeros do not mean absent geometry. The OBJ uses points for stationary pivots and comparison lines for paired positions.

## OA-014 — Ambiguous corners

[Packet selection](../observation-type-maps/entity-packets.mjs) retains opcode and screen coordinates only. [Audit](../observation-interpretation-maps/ambiguity.mjs) separates repeated corners, within-part pixel collisions and cross-part collisions in that order. At Right tick 15, 74 of 88 matched uniquely. Assuming one part per polygon would narrow seven more to one possibility. Seven remain unresolved. Do not silently promote conditional matches.

Ticks 15, 16 and 38 had 14, 23 and 10 ambiguous packets. All used textured opcodes 0x34 or 0x3C. UV values were not retained. Test ordered texture corners across views on known matches first. Account for seams and repeated mappings.

## OA-015 — UV evidence for connectivity

[Selection](../observation-type-maps/entity-packets.mjs) saves packed UV words, palette and page from changed textured packets. [Evaluation](../observation-interpretation-maps/uv-check.mjs) learns only from unique screen matches in two directions and tests the third direction at ticks 15, 16, 38. Run validate.mjs in the local OA-015 data folder. Up was incomplete after probe errors and excluded.

Ordered UVs narrowed 27/47 Right, 3/12 Left and 12/24 Down ambiguous packets. Among 603 screen-unique packets we could predict 149 fully, with six disagreements, all on Left. Local coordinates are compared, not persistent object IDs. Repeated frames are correlated. Treat UVs as supporting evidence only. No inferred faces were exported.

## SC-001 — Screenshot assessment

Run `node observation-interpretation-maps/pair-scene.mjs` from the root with the original SC-001 OBJ, OA-015 RIGHT15 and OA-016 replay screenshots. Open SC-001-pair.html in the local OA-016 data folder. Keep the embedded shots ignored. The report is a comparison aid, separate from the scene OBJ.

Tick 18 gave the strongest average colour contrast across projected group boundaries among ticks 13–18 (sampled two pixels either side of convex hulls). This is a pairing heuristic across replays, not a measured universal delay. Only five C2 centres are on screen. The camera check rounded marker centres to integer terrain coordinates. 261/276 exactly matched Redux and 15 differed by one native pixel, including off-screen samples. Terrain footprint covers 89.5% of the image before visibility tests. It is not a similarity score.

The foreground trees and tank align visually. Several road edges follow the grid. Fence detail and leafy patches lack separate representation. Check draw evidence before interpreting them as independent objects. The upper edge includes coverage gaps in the older terrain sample.

## OA-017 — Zigzag control

SC-001's nine line pairs match the idle and Right pivots at tick 15 within 0.00005 per coordinate. They compare states. OA-017 is a separate path sampled every six VSyncs over Right, Down, Right, Down, Right (18 ticks each). The GTE probe failed to start. In this save, signed 16-bit RAM word index 557570 and the following two words tracked a candidate base position. Its X/Z displacement matched P11 within two units at ticks 15 and 16. The vertical offset was about 85 units. Verify again on other saves. Three landmark triples (790698, 794236, 791064) stayed fixed. The idle control held the starting position through tick 90. See path.json and control.json in the ignored OA-017 folder.
