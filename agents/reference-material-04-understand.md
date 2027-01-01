# reference-material-04-understand.md — Understand

[The 7 steps of awareness](reference-material.md) · Step 4 of 7

An **observation interpretation map** explains how to read the selected values. For terrain, match packed screen coordinates to projected grid points before deciding which points connect. The [interpreter](../game-bridge/05-observation/observe.mjs) applies the map.

**Hand off** the rule, the test that supports it and a case where it fails. If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, scene, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.

Run `node 04-understand/replay.mjs` to replay local cases OA-004 through OA-007. Missing data is skipped. Run `npm.cmd test` for synthetic checks without Redux or local captures.

See [experiment history](history.md) for the motion, projection, terrain and diagonal checks in OA-004 through OA-008.

## Geometry lab

Run node experiments/gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.

## Controlled buddy

Use [compareTrials](../game-bridge/04-understand/player.mjs) with entity samples from idle, Left and Right at equal times from one baseline. Check projected bounds against the screen. Group colours follow enumeration order. A unique opposing X response suggests control for that camera angle. Missing matches are inconclusive. The centroid is an estimate.

Use followGroup with a previously identified group and the next frame’s clusters. Prefer a unique full match. Otherwise require a unique majority of at least three distinct parts. Median shared-part displacement estimates movement without shifting the anchor when parts disappear. Treat null as missing evidence. Similar characters can share part shapes, so verify against input and screen position.

For crowded views use locateSequence(seed, parts(data)) before proximity clustering. Supply the ordered parts of a previously verified buddy. It requires a unique connected, complete sequence and returns an estimated centre. Recheck control after changing buddies or equipment. A missing or ambiguous sequence returns null.
