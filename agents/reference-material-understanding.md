# reference-material-understanding.md — Understanding

[The 7 steps of awareness](reference-material.md) · Step 4 of 7

An **observation interpretation map** explains how to read the selected values. For terrain, match packed screen coordinates to projected grid points before deciding which points connect. The [interpreter](../observation-interpretation-maps/observe.mjs) applies the map.

**Hand off** the rule, the test that supports it and a case where it fails. If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, scene, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.

Run `node observation-interpretation-maps/replay.mjs` to replay local cases OA-004 through OA-007. Missing data is skipped. Run `node --test observation-interpretation-maps/*.test.mjs` for synthetic checks without Redux or local captures.

## Geometry lab

Run node gte-study.mjs on its own. Open lab.html in the printed session folder, then press Play. Both GTE commands use the same isolated runtime, so run them sequentially. The new study uses 14 edge cases and 192 cube samples. It compares naive division and a separate fixed-point prediction against Redux pixels, depth and MAC0 with DQA=1. It records flags without predicting them. See https://psx-spx.consoledev.net/geometrytransformationenginegte/ for reciprocal arithmetic. The four terrain views are illustrative WebGL shaders. The cube points come from the isolated experiment. No game assets are needed.
