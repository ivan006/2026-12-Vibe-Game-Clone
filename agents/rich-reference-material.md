# agent.md — Game bridge

Start here for PCSX-Redux, controls, observation maps. Run bridge commands from `game-bridge/` unless a section specifies the repository root.

**Check first.** Run `node redux.mjs status`. If HTTP fails, look for an existing window. Ivan closes Redux. Never launch a second instance. Preserve saves and report when paused. Stop immediately when asked to wait.

**For scene capture** use [the scene launcher](#capture-a-scene).

**Preferred launch for ordinary play.** With Redux closed, double-click [Quick Slot 1](../game/Start-Redux-Quick-Slot1.cmd). It restores slot 1, runs for one second and pauses. This launcher does not write a save.

**Rotate once.** From paused gameplay, run `node redux.mjs press SELECT 6` followed by `node redux.mjs step 54`. This advances gameplay and leaves Redux paused.

[Setup](#launch-modes) · [Commands](#commands) · [Controls](#emulator-keyboard-controls) · [File locations](#where-the-original-game-and-emulator-files-are) · [GPU](#gpu-diagnostics) · [Paired trials](#paired-trials) · [Observation workflow](#five-stage-observation-workflow) · [Runtime bindings](#runtime-bindings) · [Experiment history](history.md)

## Overview

Team Buddies is the reference for the browser project. Distinguish measured behaviour from visual estimates.

## How to inspect the original

Compare screenshots before and after short inputs. Check scale, framing, routes and which details are painted. Verify the disc and slot before loading.

## Emulator keyboard controls

**Rotate the gameplay camera with Select (Backspace).** Start (Enter) pauses the game. If Redux itself is paused, keyboard input needs emulation running. From the paused bridge, use `node redux.mjs press SELECT 6` followed by `node redux.mjs step 54` to allow time for the view to settle. These commands advance gameplay and leave Redux paused. Release between taps. Run `node select-study.mjs --cycle` to repeat the test and restore the starting snapshot.

| Keyboard  | PS1      | Default gameplay action                                          |
| --------- | -------- | ---------------------------------------------------------------- |
| Arrows    | D-pad    | Move or steer                                                    |
| Z         | Square   | Attack or pick up and throw a crate                              |
| S         | Triangle | Switch controlled buddy                                          |
| D         | Circle   | Walk, open a crate, enter or exit a vehicle, unload a crate      |
| X         | Cross    | Jump, drive forward or keep a plane aloft                        |
| Q         | L1       | Assign buddies while using binoculars                            |
| A         | L2       | Give building orders                                             |
| R         | R1       | Strafe. With direction input, turn a tank turret or roll a plane |
| F         | R2       | Use binoculars for squad commands                                |
| Backspace | Select   | Rotate the camera                                                |
| Enter     | Start    | Pause menu                                                       |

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

## Capture a scene

1. Check for an existing instance. Ivan closes Redux. With Redux closed, double-click [Start-Redux-Scene-Probe.cmd](Start-Redux-Scene-Probe.cmd) here. It uses the interpreter, debugger, HTTP and both probes. It loads slot 1 and pauses after one second. Use --no-slot for a normal boot or --check for a path check only.
2. Navigate to the desired view. Double-click [Capture-Scene.cmd](Capture-Scene.cmd). It pauses Redux, samples without pressing any direction and restores the paused state. The ordinary Quick Slot launcher lacks the projection probe.
3. Look for the matching OBJ and PNG in scenes/. Source observations go in observations/. Local JSON, screenshot and metadata go in observation-data/. If only terrain is available you get an observation without a scene. A marker-only capture means no usable surface was found.

From game-bridge/ run `node capture-scene.mjs --help` for options. The CLI requires paused Redux. Each attempt samples a separate VSync, up to four by default. --vsyncs sets the attempt limit. --screen-delay sets the number of extra VSyncs before each screenshot (default zero). Check alignment visually. The report distinguishes the selected frame's inputs from all attempted inputs.

For a temporary movement only when surface evidence is missing, use `node capture-scene.mjs Live-surface --allow-nudge`. This permits ten Right ticks. --do accepts an explicit sequence such as SELECT:6,NONE:54. Both run inside the temporary trial. If restoration fails, leave Redux paused and check the error before retrying. A missing or failing GTE handler requires the scene probe launcher.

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

## Geometry lab

Run node gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.

## Camera observation without images

From paused Redux, run `node select-study.mjs` for idle, repeated taps and held Select. Use `node select-study.mjs --cycle` for ten taps. Uses GPU counters and temporary state only. See [default controls](#emulator-keyboard-controls). Backspace maps to Select. Each tap lasts six refreshes with 54 released.

## Bridge operating notes

From `game-bridge/`, run `node redux.mjs status`. Offline tests write to ignored `temp/`. Captures and traces go to ignored `sessions/`.

- `screen` saves a PNG in ignored `sessions/`. `regs` reads MIPS registers. `caps` checks GPU dump support.
- `pause` before `step 1` or `press DOWN 6`. Both count VSyncs and leave Redux paused. Use `resume` to continue.

Redux HTTP defaults to 127.0.0.1:8080. Override the port with `REDUX_PORT`. Timed input uses `probe.lua`. A single VSync without writes does not establish a freeze. From paused with manual logging off, `node gpu.mjs 12` samples overdraw and `node gpu.mjs --vram 12` counts changes in video memory. Both advance gameplay. For idle comparisons and recovery see [paired trials](#paired-trials).

## Five-stage observation workflow

| Stage                             | Responsibility                                                                                                                                                                       | Where                                                         |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| 1. Runtime variables              | Redux exposes GTE registers, RAM and GPU packet words.                                                                                                                               | [Projection probe](projection-probe.lua) and HTTP             |
| 2. Observation type map           | Select relevant signals for [terrain](../observation-type-maps/terrain.mjs), [projection](../observation-type-maps/projection.mjs) or [motion](../observation-type-maps/motion.mjs). | [Collector](../observation-type-maps/collect.mjs)             |
| 3. Observation data               | Keep selected raw values and their type for offline reuse. Keep legacy captures, trial scripts and screenshots local too.                                                            | Git-ignored `observation-data/<id>/`                          |
| 4. Observation interpretation map | Decode measured positions, test patterns and generate marker geometry.                                                                                                               | [Interpreter](../observation-interpretation-maps/observe.mjs) |
| 5. Observation                    | A timestamped OBJ with coloured cubes at measured centres.                                                                                                                           | `observations/`. A scene combines several observation OBJs.   |

An observation is the final OBJ. Raw data belongs in stage 3. Keep guesses out of geometry. Keep original game assets separate. Ivan handles staging and commits.

### Scenes and assessments

An observation is a standalone OBJ. A scene is a collection of observations in one OBJ under scenes/. Keep all source OBJs in observations/. Use shared terrain coordinates, one named object per source and OBJ comments for provenance. Keep gaps and uncertain markers visible. An assessment compares a scene with a screenshot at a measured camera pose. Record the source frames, alignment, coverage and unexplained differences separately. The assessment is not part of the scene OBJ.

Pair a scene with a reference PNG in the same folder using exactly the same filename stem. Screenshots stay Git-ignored. Record the screenshot tick and the geometry capture tick separately.

Run `node observation-interpretation-maps/scene.mjs NewID First.obj Second.obj --screenshot path/to/reference.png` at the repo root with existing filenames. Omit --screenshot and its path for an unpaired scene. Use positive or relative position indices. Untextured points, lines and faces are supported. Source materials are omitted and inline RGB is preserved. Check axes, units and alignment first. Never combine local coordinates from different frames without registration.

### Offline example

From the repo root with Node 22, use an unused timestamp. This example needs the local OA-006 capture. Both commands refuse to overwrite existing files.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain'
node observation-type-maps/collect.mjs terrain $id observation-data/2026-12-31_18-27-33_OA-006_Height-grid/0.json
node observation-interpretation-maps/observe.mjs "observation-data/$id/terrain.json" $id
```

To reinterpret saved data, repeat only the second command with a fresh output ID. For projection, pass one full GTE frame. For motion, pass three sparse XYZ files in order (idle, Right at 18, Right at 54). Use the corresponding type name and JSON filename. New OBJs embed RGB values. Older OBJs may also have matching MTL files.

For a live frame, call `collect('terrain', [frame], before, after)` with the stop response and RAM snapshots. Persist only its returned JSON in stage 3. The selected packets retain packed screen words. Stage 4 matches them to coordinates. The default export shows marker cubes. Use --surface for a partial diagnostic mesh with packet evidence. Partial lattices produce only measured markers, with the failed completeness check recorded in the OBJ header.

Run `node observation-interpretation-maps/replay.mjs` to replay local cases OA-004 through OA-007. Missing data is skipped. Run `node --test observation-interpretation-maps/*.test.mjs` for synthetic checks without Redux or local captures.

### Export a terrain surface

From the repo root, run the following with an unused timestamp and a local terrain capture containing selected packets or the legacy OA-007 matched rows.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain-surface'
node observation-interpretation-maps/observe.mjs observation-data/2026-12-31_18-30-28_OA-007_Diagonals/match0.json $id --surface
```

The [surface map](../observation-interpretation-maps/surface.mjs) preserves planar quads and complete triangle pairs, shares measured vertices and leaves unsupported cells open. Groups indicate height range per face. Packet matches establish prepared geometry only. No collision, texture or walkability claims.

## Runtime bindings

The [Lua probe](projection-probe.lua) is an optional extension to the bridge probe for debugger plus interpreter sessions. It scans the first 2 MiB for RTPS/RTPT, hooks up to 512 sites and samples only shifted operations. Use the existing emulator management instructions before launching. The base probe alone lacks this handler.

Each row contains PC, signed input X/Y/Z from CP2D 0–5, packed CP2C 0–7 (rotation and translation), CP2C 24–26 (offsets and H), resulting depth and packed screen XY. The post-instruction hook reads CP2D 17–19 and 12–14. A transform can include object motion.

For a new authorized experiment, start paused. Take [snapshotRAM](../observation-interpretation-maps/runtime.mjs) before stepping, POST start to lua/gtecount, step one VSync, POST stop and take the second snapshot. Always POST release in finally. Pass the stop result and both snapshots to interpretFrame. Keep snapshots in memory. A quiet frame can yield no changed coordinates. The packet check covers only changed 0x34 and 0x3C packets with matching lengths. It does not prove GPU execution.

If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, scene, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.

## Recording new work

Keep repeatable commands and safeguards here. Append experiment IDs, input conditions, measurements, limitations and open questions to [history.md](history.md). Preserve earlier findings when a later trial changes the conclusion.
