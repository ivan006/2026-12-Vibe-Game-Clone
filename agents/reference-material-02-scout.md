# reference-material-02-scout.md — Scout

[The 5 stages of awareness](reference-material.md) · Stage 2 of 5

Search the available signals for what matters to a question. Keep the selected values as **raw data**.

An **observation type map** tells us which runtime variables to look at for a question. To study the shape of a hill, select terrain points, including those outside the current view. To study movement, compare positions after input with positions during idle.

**Hand off** the question, selected variables and why each matters. See the [collector](../reference%20material%20collection%20process/02-scout/collect.mjs) and maps for [terrain](../reference%20material%20collection%20process/02-scout/terrain.mjs), [projection](../reference%20material%20collection%20process/02-scout/projection.mjs), [motion](../reference%20material%20collection%20process/02-scout/motion.mjs), [entities](../reference%20material%20collection%20process/02-scout/entities.mjs) and [packets](../reference%20material%20collection%20process/02-scout/entity-packets.mjs).

## Keep the relevant raw data

Keep the selected values and their capture context together. Keep it local in Git-ignored `02-scout/raw-data/<id>/`. Keep screenshots, trial scripts and legacy captures local too.

**Hand off** the capture ID, inputs, timing, local data path and any missing samples. Offline bridge tests use ignored `reference material collection process/temp/`.

For a live frame, call `collect('terrain', [frame], before, after)` with the stop response and RAM snapshots. Persist only its returned JSON in the raw data folder.

## Paired trials

Reload the probe first. Start paused with no other probes, controller input or manual logging. Run node experiments/pair.mjs 2 RIGHT:12 NONE:8 for an idle control and a matching input sequence sampled every two VSyncs. Each run uses the same temporary snapshot. The bridge restores it at the end. Avoid experiments that write to memory cards. After interruption pause and use node experiments/pair.mjs finish before reloading Lua to recover an outstanding snapshot.

Under sessions/pair-*, comparison.json reports the first sampled visual difference, matched-time screen shifts and successive input-frame shifts in pixels. Missing shifts are uncertain. A frame difference can come from any visible object. These are proxies for response timing and camera motion. Compare against an all-NONE pair before attributing changes to input.

With the updated probe, node launchers/gpu.mjs 12 also reports byKind pixel writes for polygons, rectangles, lines and transfers. These measure workload. Primitive counts require separate command instrumentation.

Stationary entity UVs use paired packet evidence. At least three distinct projected polygons must agree on a single buffer spacing. Both copies must match in corner order, opcode, UVs, page and palette. A lone copy or conflicting pair is excluded. The stationary-pair tag records this inference. Matching buffers do not prove visibility or freshness. No movement is required.
