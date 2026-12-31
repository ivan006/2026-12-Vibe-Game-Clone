# reference-material.md

## Overview

Team Buddies is the reference for the browser project. Distinguish measured behaviour from visual estimates.

## How to inspect the original

Compare screenshots before and after short inputs. Check scale, framing, routes and which details are painted. Battle Hill was last saved in slot 1. Verify before loading.

## The emulator-to-command-line bridge

From [game-bridge](../../game-bridge/agent.md), run `node redux.mjs status`. Offline tests write to ignored `temp/`. Captures and traces go to ignored `sessions/`.

- `screen` saves a PNG in ignored `sessions/`. `regs` reads MIPS registers. `caps` checks GPU dump support.
- `pause` before `step 1` or `press DOWN 6`. Both count VSyncs and leave Redux paused. Use `resume` to continue.

Redux HTTP defaults to 127.0.0.1:8080. Override with `REDUX_PORT`. Timed input and inspection use `probe.lua`. From paused with manual logging off, node gpu.mjs 12 requests overdraw stats with the updated probe. Live overdraw verified at 25 guest FPS with writes every other VSync. Zero writes on one tick alone do not indicate a freeze. Use node gpu.mjs --vram 12 to count changed video memory words. Both advance gameplay without input. New byKind fields count pixel writes per category. From paused, node pair.mjs 2 RIGHT:12 NONE:8 compares against idle and restores a temporary snapshot. Check comparison.json for visual onset and estimated background shifts. See the bridge guide for recovery.

## Managing the emulator wisely

**Preferred launcher** — With Redux closed, double-click [Start-Redux-Quick-Slot1.cmd](../Start-Redux-Quick-Slot1.cmd) in the game folder. It starts the full bridge, restores slot 1, runs for one second, then pauses and verifies the pause. No saves are written.

Check for an existing window even if HTTP fails. The user closes instances. Avoid duplicates and preserve saves. Tell the user when paused. Stop immediately when asked to wait.

From the repo’s `game` folder, use these alternatives for troubleshooting. Close Redux between runs. All use the same interpreter, BIOS and disc without test mode.

- `Start-Redux-Normal.cmd` turns HTTP off and skips the Lua probe.
- `Start-Redux-HTTP.cmd` uses native HTTP for status, pause, resume and screenshots. No Lua probe.
- `Start-Redux-HTTP-And-Lua-Bridge.cmd` adds the Lua probe to HTTP for pad input, VSync stepping, registers and telemetry.

Redux saves the web-server setting. Use HTTP only on a trusted network. Append `--check` to verify paths and flags without launching.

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

- Bridge — `game-bridge/` in this repository. See `README.md` and ignored `local.json`.
- Emulator — `Documents\Codex\2026-12-30\referenced-chatgpt-conversation-this-is-an\work\redux\pcsx-redux.exe`
- Archive — `Downloads\pcsx-redux-nightly-36290.20261230.17-x64.zip`
- BIOS — `Downloads\bios\scph5501.bin`
- Disc — `Downloads\Team Buddies\Team Buddies (USA)\Team Buddies (USA).cue`. Keep both BIN tracks beside it.


## Observation workflow

Follow the [five stages](../../game-bridge/agent.md#five-stage-observation-workflow). Selected raw data stays local in observation-data/. Individual OBJs live in observations/. Collections are worldview OBJs in worldviews/.
