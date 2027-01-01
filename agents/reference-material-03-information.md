# reference-material-03-information.md — Information

[The 7 steps of awareness](reference-material.md) · Step 3 of 7

**Observation data** is the set of raw values selected by that interest. Keep it local in Git-ignored `03-information/data/<id>/`. Keep screenshots, trial scripts and legacy captures local too.

**Hand off** the capture ID, inputs, timing, local data path and any missing samples. Offline bridge tests use ignored `game-bridge/temp/`.

For a live frame, call `collect('terrain', [frame], before, after)` with the stop response and RAM snapshots. Persist only its returned JSON in the observation data folder.

## Paired trials

Reload the probe first. Start paused with no other probes, controller input or manual logging. Run node experiments/pair.mjs 2 RIGHT:12 NONE:8 for an idle control and a matching input sequence sampled every two VSyncs. Each run uses the same temporary snapshot. The bridge restores it at the end. Avoid experiments that write to memory cards. After interruption pause and use node experiments/pair.mjs finish before reloading Lua to recover an outstanding snapshot.

Under sessions/pair-*, comparison.json reports the first sampled visual difference, matched-time screen shifts and successive input-frame shifts in pixels. Missing shifts are uncertain. A frame difference can come from any visible object. These are proxies for response timing and camera motion. Compare against an all-NONE pair before attributing changes to input.

With the updated probe, node launchers/gpu.mjs 12 also reports byKind pixel writes for polygons, rectangles, lines and transfers. These measure workload. Primitive counts require separate command instrumentation.
