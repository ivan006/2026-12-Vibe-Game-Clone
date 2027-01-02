# reference-material-03-understand.md — Understand

[The 5 stages of awareness](reference-material.md) · Stage 3 of 5

Interpret the raw data and record what the evidence supports as **observations**.

An **observation interpretation map** explains how to read the selected values. For terrain, match packed screen coordinates to projected grid points before deciding which points connect. The [interpreter](../reference%20material%20collection%20process/03-understand/observe.mjs) applies the map.

**Hand off** the rule, the test that supports it and a case where it fails. If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, situation, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.

Run `node 03-understand/replay.mjs` to replay local cases OA-004 through OA-007. Missing data is skipped. Run `npm.cmd test` for synthetic checks without Redux or local captures.

See [experiment history](history.md) for the motion, projection, terrain and diagonal checks in OA-004 through OA-008.

## Geometry lab

Run node experiments/gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.

## Controlled buddy

Use [compareTrials](../reference%20material%20collection%20process/03-understand/player.mjs) with entity samples from idle, Left and Right at equal times from one baseline. Check projected bounds against the screen. Group colours follow enumeration order. A unique opposing X response suggests control for that camera angle. Missing matches are inconclusive. The centroid is an estimate.

Use followGroup with a previously identified group and the next frame’s clusters. Prefer a unique full match. Otherwise require a unique majority of at least three distinct parts. Median shared-part displacement estimates movement without shifting the anchor when parts disappear. Treat null as missing evidence. Similar characters can share part shapes, so verify against input and screen position.

For crowded views use locateSequence(seed, parts(data)) before proximity clustering. Supply the ordered parts of a previously verified buddy. It requires a unique connected, complete sequence and returns an estimated centre. Recheck control after changing buddies or equipment. A missing or ambiguous sequence returns null.

## Form an observation

An **observation** is what we understood from one witnessing, saved as a timestamped OBJ in `03-understand/observations/`. Use coloured cubes for measured centres. Leave unsupported geometry open. Keep observations separate from assets for Tea Buddies. Ivan handles staging and commits.

**Hand off** the OBJ name, source data ID, coordinate system and what the geometry establishes.

## Offline example

From `reference material collection process/` with Node 22, use an unused timestamp. This example needs the local OA-006 capture. Both commands refuse to overwrite existing files.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain'
node 02-scout/collect.mjs terrain $id 02-scout/raw-data/2026-12-31_18-27-33_OA-006_Height-grid/0.json
node 03-understand/observe.mjs "02-scout/raw-data/$id/terrain.json" $id
```

To reinterpret saved data, repeat only the second command with a fresh output ID. For projection, pass one full GTE frame. For motion, pass three sparse XYZ files in order (idle, Right at 18, Right at 54). Use the corresponding type name and JSON filename. New OBJs embed RGB values. Older OBJs may also have matching MTL files.

The default export shows marker cubes. Use --surface for a partial diagnostic mesh with packet evidence. Partial lattices produce only measured markers, with the failed completeness check recorded in the OBJ header.

## Export a terrain surface

From `reference material collection process/`, run the following with an unused timestamp and a local terrain capture containing selected packets or the legacy OA-007 matched rows.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain-surface'
node 03-understand/observe.mjs 02-scout/raw-data/2026-12-31_18-30-28_OA-007_Diagonals/match0.json $id --surface
```

The [surface map](../reference%20material%20collection%20process/03-understand/surface.mjs) preserves planar quads and complete triangle pairs, shares measured vertices and leaves unsupported cells open. Groups indicate height range per face. Packet matches establish prepared geometry only. No collision, texture or walkability claims.

## Entity surfaces during situation capture

Capture-Situation and Auto-Scan-World retain changed entity polygon candidates in entities.json for the selected frame. The observation folder gets an Entity-surfaces.json report when entity parts exist and a separate Entity-surfaces.obj when any faces qualify. Existing marker and situation exports stay compatible. No full memory image or texture image is saved.

Each distinct screen corner must match one measured vertex and all corners must belong to the same part. Repeated screen positions, ambiguous matches and mixed parts remain report-only. OBJ texture coordinates are page-relative texel centres with inverted V. Packet order, raw UVs, page and CLUT remain in JSON. Matches describe partial observed surfaces, not object identities or visibility guarantees. The launcher tests exercise a textured quad in both probe modes. OA-015 Left, Right and Down at ticks 15, 16 and 38 yielded 603 accepted packets and 83 withheld. OA-135 lacks the packets required for retrospective UV export.
