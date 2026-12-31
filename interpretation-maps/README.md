# README.md — Interpretation maps

An observation is raw input. A map tells you where to look and how to interpret it. An interpretation is the result for one encounter. Keep guesses revisable.

From the repo root run `node interpretation-maps/replay.mjs` to read local observations. Missing cases are skipped. Run `node --test interpretation-maps/check.test.mjs` anywhere you have the repo and Node. Neither command touches Redux.

## Find a signal again

| Map | Where to look | Result in the original sample |
|---|---|---|
| [Motion](motion.mjs) OA-004 | Compare idle centres with Right at offsets 18 and 54. Match both displacements from idle. | 28 shifted by X −114 then −135, 7 by +21 then 0. Select unresolved. |
| [Projection](projection.mjs) OA-005 | Compare GTE depth, filter to 640 × 238, group by rotation and translation, deduplicate within groups. | 873 samples, zero depth mismatches, 381 distinct in-frame samples in 15 groups. T3 overlapped a canopy. T2 and T4 overlapped a tank. Group numbers change between frames. |
| [Terrain](terrain.mjs) OA-006 | Try projection PC 0x800AF6D8. Keep off-screen points. Verify a complete X/Z lattice with one height per site. Height = −Y. | 25 × 17 sites at spacing 512. Heights 0, 256, 384, 768, 1536, 1792, 2048. |
| [Diagonals](diagonals.mjs) OA-007 | Compare changed GPU packet coordinates against that frame's projected grid. Check all four heights before classifying. | 109 planar quads. 52 bent triangle pairs all joined equal heights, 30 lower and 22 higher than the alternative. |

These are sample results. Equal height and shortest diagonal predict the same choice here. Seek a cell where neither diagonal joins equal heights before deciding which rule applies. No player, camera or terrain storage address has been confirmed.

## Runtime bindings

The [Lua probe](../game-bridge/projection-probe.lua) is an optional extension to the bridge probe for debugger plus interpreter sessions. It scans the first 2 MiB for RTPS/RTPT, hooks up to 512 sites and samples only shifted operations. Use the existing emulator management instructions before launching. The base probe alone lacks this handler.

Each row contains PC, signed input X/Y/Z from CP2D 0–5, packed CP2C 0–7 (rotation and translation), CP2C 24–26 (offsets and H), resulting depth and packed screen XY. The post-instruction hook reads CP2D 17–19 and 12–14. A transform can include object motion.

For a new authorized experiment, start paused. Take [snapshotRAM](runtime.mjs) before stepping, POST start to lua/gtecount, step one VSync, POST stop and take the second snapshot. Always POST release in finally. Pass the stop result and both snapshots to interpretFrame. Keep snapshots in memory. A quiet frame can yield no changed coordinates. OA-007 used ten Right ticks before the measured step. The packet check covers only changed 0x34 and 0x3C packets with matching lengths. It does not prove GPU execution.

If the PC changes, group rows by PC and try terrain(rows, pc) on each. Reject incomplete or contradictory grids. Record the game build, scene, input and counterexamples with future findings. Preserve old IDs. Update the relevant map and test when a new observation changes the interpretation.


## OA-008 — Transfer test, unchanged maps

Right 120 ticks, then Down 90 with capture steps between. Both views had zero depth mismatches and 361 sites on a 25 by 17 lattice with an unsampled 8 by 8 corner. The strict grid check rejected both, so interpretFrame skipped diagonals. The diagnostic OBJs show only measured centres. The gap does not establish missing terrain.

Running diagonals separately on local east0.json and south1.json (h plus data.points filtered to terrainPC) gave 57 and 38 equal-height pairs respectively. Two east cells were unresolved. Views overlap. Of 136 south sites beyond OA-006, three had height -256. Fully new cells included 62 planar quads and two bent pairs, both equal-height. Next test partial lattice detection without filling gaps or accepting arbitrary sparse points.
