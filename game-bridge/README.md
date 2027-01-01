# Redux bridge

See [The 7 steps of awareness](../agents/reference-material.md) for the current observation workflow.

Local PCSX-Redux diagnostics using its HTTP server and a Lua handler. Node 22. Run `npm.cmd ci` for image analysis and tests. The launcher and CPU trace need no packages. Run commands here. Run `npm.cmd test` to check the bridge and numbered folders offline.

For scene acquisition use [Capture a scene](../agents/reference-material-06-awareness.md#capture-a-scene). Both clickable scene tools are in this folder.

## Folder layout

- `01-world/` through `07-worldview/` follow the [seven steps](../agents/reference-material.md).
- `launchers/` runs Redux and coordinates scene capture. The clickable shortcuts stay here in the bridge root.
- `experiments/` holds comparisons, studies and their tests.
- `sessions/`, `temp/`, `03-information/data/` and scene screenshots stay local.

## Launch modes

From the repo’s `game` folder, use one launcher at a time. Close Redux between runs. All use the same interpreter, BIOS and disc without test mode.

- `Start-Redux-Normal.cmd` turns HTTP off and skips the Lua probe.
- `Start-Redux-HTTP.cmd` turns HTTP on and skips the Lua probe.
- `Start-Redux-Quick-Slot1.cmd` starts the full bridge, restores slot 1, runs for one second, then pauses and verifies the pause. Close Redux first. No saves are written.
- `Start-Redux-HTTP-And-Lua-Bridge.cmd` turns HTTP on and loads the full Lua bridge.

Redux saves the web-server setting. Use HTTP only on a trusted network. Append `--check` to verify paths and flags without launching.

## Windows setup

1. Copy `local.example.json` to `local.json`. Set absolute paths to your emulator, BIOS and disc. Forward slashes work.
2. Run `node launchers/launch.mjs --check` to verify files without starting Redux. Run `node launchers/test.mjs` for an offline input test.
3. Check for an existing instance first. If none is open, run `Launch-Redux.cmd`. This copies the probe beside Redux and starts interpreter mode with the web server enabled. Use a trusted network since Redux can listen beyond localhost.

For an existing session, enable the web server and load `../01-world/probe.lua` from the Lua console with `dofile([[C:/full/path/to/probe.lua]])`. Reload it after edits. Set `REDUX_PORT` for a nondefault client port.

## Commands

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


## Passive diagnostics first

Run `node launchers/trace.mjs 120` while Redux is running. The Lua probe records up to 600 consecutive VSync samples with no screenshots, controller changes or pauses. The JSON in sessions/ includes PC, 34 register values, guest FPS when supported and last-frame GPU write statistics when available. Passive traces leave GPU logging unchanged. Missing stats are null. Sampling at VSync can repeatedly catch the same interrupt routine. Neither a repeated PC nor zero guest FPS proves a hang.

Optionally append up to eight decimal or hex RAM byte offsets in the first 2 MiB. Values are sampled read-only. Use one trace at a time.

## Optional visual sessions

With Redux paused, run `node experiments/observer.mjs 5 NONE:10 RIGHT:30 NONE:10`. This advances gameplay and presses Right. Each phase is divided into intervals of up to five VSyncs. The result stays paused. Open the printed folder's index.html or run `node experiments/observer.mjs report sessions/NAME` to reanalyse saved PNGs and session.json. Patch estimates measure screen movement within ±16 pixels per interval. They cannot isolate player movement.

Run `npm.cmd test` offline.

## Local files

Run commands from the repository’s `game-bridge` folder. Offline test fixtures go to `temp/`. Screenshots, traces and observation reports go to `sessions/`. Both folders are ignored by Git. Keep any sessions you want to analyse later. The launcher still deploys its Lua runtime copy next to the external emulator.



## GPU diagnostics

Start paused with manual GPU logging off. Run `node launchers/gpu.mjs 12` after loading the updated probe. This enables logging with overdraw for a short no-input step and disables it on exit. A 404 means the probe needs reloading. Pixels counts distinct locations touched and writes includes repeated writes. Null means unavailable. No command dumps are saved.

`node launchers/gpu.mjs --vram 12` compares 16-bit video memory words after each single step. Only counts are saved in sessions/. Zero changes can mean repeated values or stale readback. Neither mode proves a freeze.

## Paired trials

Reload the probe first. Start paused with no other probes, controller input or manual logging. Run node experiments/pair.mjs 2 RIGHT:12 NONE:8 for an idle control and a matching input sequence sampled every two VSyncs. Each run uses the same temporary snapshot. The bridge restores it at the end. Avoid experiments that write to memory cards. After interruption pause and use node experiments/pair.mjs finish before reloading Lua to recover an outstanding snapshot.

Under sessions/pair-*, comparison.json reports the first sampled visual difference, matched-time screen shifts and successive input-frame shifts in pixels. Missing shifts are uncertain. A frame difference can come from any visible object. These are proxies for response timing and camera motion. Compare against an all-NONE pair before attributing changes to input.

With the updated probe, node launchers/gpu.mjs 12 also reports byKind pixel writes for polygons, rectangles, lines and transfers. These measure workload. Primitive counts require separate command instrumentation.

## Comparing Tea Buddies with a paused reference

Run node experiments/pair.mjs 2 NONE:12 NONE:48, then replace the first NONE with RIGHT and LEFT in separate runs. Confirm the idle control matches. Run node experiments/browser-trial.mjs to collect deterministic browser views and a locked camera control. The separate Vite server uses the sibling game dependencies and Edge. It injects the test hook in memory.

Run node experiments/compare-views.mjs sessions/BROWSER sessions/RIGHT_PAIR sessions/LEFT_PAIR sessions/views.html using the printed directory names. Keep this self-contained report local. It contains frame images. Select a sample and click two landmarks to measure their separation. The 4:3 reference display and 50 Hz timing are assumptions. At 60 Hz the browser holds input for 14 simulation steps, about 7 ms shorter than the nominal reference press.

The tracker samples three screen bands. Treat missing values as unknown and disagreement as possible parallax. Validate the fixed camera series before interpreting timing. Pixel-write categories are not geometry counts.

## GTE geometry experiment

Run node experiments/gte.mjs from the bridge. It uses the Windows emulator path in local.json and an isolated headless interpreter with debugger enabled. No disc, live session or numbered saves are used. Run one experiment at a time. Never load gte-fixture.lua in a game session. It replaces the isolated machine state with a tiny test program. The private runtime is under temp/gte-runtime and results are under sessions/gte-*.

The three execution breakpoints sample before RTPS, between RTPS and RTPT, and after RTPT. CP2C.r holds packed rotation coefficients (12 fractional bits), translation, 16.16 offsets and H. CP2D.r holds signed vertex pairs and the screen FIFO. Read slot 14 after RTPS and slots 12 through 14 after RTPT. The depth FIFO ends at slot 19.

With identity rotation, Z translation 256, H 128 and centre (160,120), (32,16,0) projects to (176,128). The second vertex lands at (144.5,128.5) before snapping. The GTE returns (144,128). The third doubles depth and halves scale. This is a synthetic arithmetic check. It does not identify a game camera, object or mesh. General depths require GTE reciprocal approximation and saturation tests before use.

## Geometry lab

Run node experiments/gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.

## OA-001 | Around the bank

The local sandbox is sessions/oa001/sandbox.html. The artifact is a rotatable schematic. Three same-side views support the relationship between a grassy bank and a bending path. Depth, back, slope and walkability are unknown. The Tea Buddies experiment combines a shelf, a painted path and a tree. It does not isolate their effects. Ivan's verdict is stored only in the viewing browser.

The original local baseline is sessions/oa001-before.png. Keep it and the generated sandbox out of Git. With the matching saved scene paused, node experiments/hill-check.mjs samples aggregate GTE activity from temporary paired trials. Run node route-test.mjs in the game folder for the demo stages. Run node experiments/oa001.mjs in the bridge folder to assemble the local views. The text and metrics in this first study describe its original trials. Review them before replacing evidence.

## Camera observation without images

From paused Redux, run `node experiments/select-study.mjs` for idle, repeated taps and held Select. Use `node experiments/select-study.mjs --cycle` for ten taps. Uses GPU counters and temporary state only. See [default controls](../agents/reference-material-01-world.md#emulator-keyboard-controls). Backspace maps to Select. Each tap lasts six refreshes with 54 released. In the tested save, polygon writes at taps 9 and 10 repeated taps 1 and 2. Tap 8 differed from the initial idle reading. Treat this as a workload pattern, not a measured angle or guaranteed return to the starting view.
