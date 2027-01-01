# reference-material-01-run-world.md — Run World

[The 5 stages of awareness](reference-material.md) · Stage 1 of 5

Run the game. Its runtime variables describe what is available to inspect at this moment.

**Runtime variables** are the values in the running game. A screenshot shows one visible result of those values. Team Buddies is the reference for the browser project. Distinguish measured behaviour from visual estimates.

**Hand off** the game build, level, save slot, camera view and whether Redux is paused. Battle Hill was last reported in slot 1. Verify before loading.

Run commands from `reference material collection process/` unless stated otherwise. [Controls](#emulator-keyboard-controls) · [Launch modes](#launch-modes) · [Capture a situation](reference-material-04-situation.md#capture-a-situation)

**Check first.** Run `node launchers/redux.mjs status`. If HTTP fails, look for an existing window. Ivan closes Redux. Never launch a second instance. Preserve saves and report when paused. Stop immediately when asked to wait.

**Preferred launch for ordinary play.** With Redux closed, double-click [Quick Slot 1](../game/Start-Redux-Quick-Slot1.cmd). It restores slot 1, runs for one second and pauses. This launcher does not write a save.

## Basic screenshots

Run `node launchers/redux.mjs screen` to save a PNG in ignored `reference material collection process/sessions/`. Native HTTP is enough. Compare screenshots before and after short inputs. Check scale, framing, routes and which details are painted. Verify the disc and slot before loading. Record the input and time between shots. A still image alone cannot establish whether a slope is walkable.

### Emulator keyboard controls

**Rotate the gameplay camera with Select (Backspace).** Start (Enter) pauses the game. If Redux itself is paused, keyboard input needs emulation running. From the paused bridge, use `node launchers/redux.mjs press SELECT 6` followed by `node launchers/redux.mjs step 54` to allow time for the view to settle. These commands advance gameplay and leave Redux paused. Release between taps. Run `node experiments/select-study.mjs --cycle` to repeat the test and restore the starting snapshot.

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

### Where the original game and emulator files are

Relative to `%USERPROFILE%` on this PC.

- Bridge — `reference material collection process/` in this repository. See this guide and ignored `local.json`.
- Emulator — `Documents\Codex\2026-12-30\referenced-chatgpt-conversation-this-is-an\work\redux\pcsx-redux.exe`
- Archive — `Downloads\pcsx-redux-nightly-36290.20261230.17-x64.zip`
- BIOS — `Downloads\bios\scph5501.bin`
- Disc — `Downloads\Team Buddies\Team Buddies (USA)\Team Buddies (USA).cue`. Keep both BIN tracks beside it.

### Launch modes

From the repo’s `game` folder, use one launcher at a time. Ivan closes Redux between runs. All use the same interpreter, BIOS and disc without test mode.

- `Start-Redux-Normal.cmd` turns HTTP off and skips the Lua probe.
- `Start-Redux-HTTP.cmd` uses native HTTP for status, pause, resume and screenshots without Lua.
- `Start-Redux-Quick-Slot1.cmd` starts the full bridge, restores slot 1, runs for one second, then pauses and verifies the pause. Close Redux first. No saves are written.
- `Start-Redux-HTTP-And-Lua-Bridge.cmd` adds Lua for controller input, stepping, registers and telemetry.

Redux saves the web-server setting. Use HTTP only on a trusted network. Append `--check` to verify paths and flags without launching.

## Beyond screenshots

Use the bridge when you need to know what changed between pictures. Redux HTTP defaults to `127.0.0.1:8080`. The Lua probe provides timed input and MIPS registers. GPU counters measure drawing activity. The GTE probe measures how 3D points project onto the screen. A VSync is one display refresh. The game can show the same frame twice.

### Bridge setup

Local PCSX-Redux diagnostics using its HTTP server and a Lua handler. Node 22. Run `npm.cmd ci` for image analysis and tests. The launcher and CPU trace need no packages. Run commands in `reference material collection process/`.

### Windows setup

1. Copy `local.example.json` to `local.json`. Set absolute paths to your emulator, BIOS and disc. Forward slashes work.
2. Run `node launchers/launch.mjs --check` to verify files without starting Redux. Run `node launchers/test.mjs` for an offline input test.
3. Check for an existing instance first. If none is open, for a standard boot run `Launch-Redux.cmd`. This copies the probe beside Redux and starts interpreter mode with the web server enabled. Use a trusted network since Redux can listen beyond localhost.

For an existing session, enable the web server and load `01-run-world/probe.lua` from the Lua console with `dofile([[C:/full/path/to/probe.lua]])`. Reload it after edits. Set `REDUX_PORT` for a nondefault client port.

### Commands

```powershell
node launchers/redux.mjs status
node launchers/redux.mjs regs
node launchers/redux.mjs caps
node launchers/redux.mjs screen
```

Status and screenshots use native HTTP. Screenshots go to ignored `sessions/`. Registers, GPU capability checks and controller commands require the probe. GPU recording is not implemented in the client.

```powershell
node launchers/redux.mjs pause
node launchers/redux.mjs step 1
node launchers/redux.mjs press DOWN 6
node launchers/redux.mjs resume
```

Step and press accept 1–600 VSyncs and leave Redux paused. A VSync can repeat a game frame. Use `node launchers/redux.mjs stop` to cancel a pending action and release the button. Run only one experiment at a time.

Keep local settings, captures, emulator binaries, BIOS, game images and saves out of Git.

### Passive diagnostics first

Run `node launchers/trace.mjs 120` while Redux is running. The Lua probe records up to 600 consecutive VSync samples with no screenshots, controller changes or pauses. The JSON in sessions/ includes PC, 34 register values, guest FPS when supported and last-frame GPU write statistics when available. Passive traces leave GPU logging unchanged. Missing stats are null. Sampling at VSync can repeatedly catch the same interrupt routine. Neither a repeated PC nor zero guest FPS proves a hang.

Optionally append up to eight decimal or hex RAM byte offsets in the first 2 MiB. Values are sampled read-only. Use one trace at a time.

### Optional visual sessions

With Redux paused, run `node experiments/observer.mjs 5 NONE:10 RIGHT:30 NONE:10`. This advances gameplay and presses Right. Each phase is divided into intervals of up to five VSyncs. The result stays paused. Open the printed folder's index.html or run `node experiments/observer.mjs report sessions/NAME` to reanalyse saved PNGs and session.json. Patch estimates measure screen movement within ±16 pixels per interval. They cannot isolate player movement.

Run `npm.cmd test` offline.

### Local files

Run commands from the repository’s `reference material collection process` folder. Offline test fixtures go to `temp/`. Screenshots, traces and observation reports go to `sessions/`. Both folders are ignored by Git. Keep any sessions you want to analyse later. The launcher still deploys its Lua runtime copy next to the external emulator.

### GPU diagnostics

Start paused with manual GPU logging off. Run `node launchers/gpu.mjs 12` after loading the updated probe. This enables logging with overdraw for a short no-input step and disables it on exit. A 404 means the probe needs reloading. Pixels counts distinct locations touched and writes includes repeated writes. Null means unavailable. No command dumps are saved.

`node launchers/gpu.mjs --vram 12` compares 16-bit video memory words after each single step. Only counts are saved in sessions/. Zero changes can mean repeated values or stale readback. Neither mode proves a freeze.

In one 25 FPS trial, writes appeared every other refresh. The `byKind` counters group writes by category. Both GPU tests advance gameplay.

### Camera observation without images

From paused Redux, run `node experiments/select-study.mjs` for idle, repeated taps and held Select. Use `node experiments/select-study.mjs --cycle` for ten taps. Uses GPU counters and temporary state only. See [default controls](#emulator-keyboard-controls). Backspace maps to Select. Each tap lasts six refreshes with 54 released.

### Runtime bindings

The [Lua probe](../reference%20material%20collection%20process/01-run-world/projection-probe.lua) is an optional extension to the bridge probe for debugger plus interpreter sessions. It scans the first 2 MiB for RTPS/RTPT, hooks up to 512 sites and samples only shifted operations. Use the existing emulator management instructions before launching. The base probe alone lacks this handler.

Each row contains PC, signed input X/Y/Z from CP2D 0–5, packed CP2C 0–7 (rotation and translation), CP2C 24–26 (offsets and H), resulting depth and packed screen XY. The post-instruction hook reads CP2D 17–19 and 12–14. A transform can include object motion.

For a new authorized experiment, start paused. Take [snapshotRAM](../reference%20material%20collection%20process/01-run-world/runtime.mjs) before stepping, POST start to lua/gtecount, step one VSync, POST stop and take the second snapshot. Always POST release in finally. Pass the stop result and both snapshots to interpretFrame. Keep snapshots in memory. A quiet frame can yield no changed coordinates. The packet check covers only changed 0x34 and 0x3C packets with matching lengths. It does not prove GPU execution.

### GTE geometry experiment

Run node experiments/gte.mjs from the bridge. It uses the Windows emulator path in local.json and an isolated headless interpreter with debugger enabled. No disc, live session or numbered saves are used. Run one experiment at a time. Never load gte-fixture.lua in a game session. It replaces the isolated machine state with a tiny test program. The private runtime is under temp/gte-runtime and results are under sessions/gte-*.

The three execution breakpoints sample before RTPS, between RTPS and RTPT, and after RTPT. CP2C.r holds packed rotation coefficients (12 fractional bits), translation, 16.16 offsets and H. CP2D.r holds signed vertex pairs and the screen FIFO. Read slot 14 after RTPS and slots 12 through 14 after RTPT. The depth FIFO ends at slot 19.

### Focused projection checks

With the situation launcher paused in the tested US level, run `node experiments/probe-stress.mjs 100` from `reference material collection process/`. This advances one refresh per request inside a temporary trial and checks restoration. Quiet requests count separately. The focused probe checks two instructions, attaches four before/after hooks once using `arm`, records between `begin` and `end`, then removes hooks with `release` in cleanup. Situation capture uses this when supported. Older probes retain the full scan. If the instruction check fails, verify the game build and level.
