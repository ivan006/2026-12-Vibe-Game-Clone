# reference-material-06-awareness.md — Awareness

[The 7 steps of awareness](reference-material.md) · Step 6 of 7

An **awareness** brings several observations together in a **scene**. For example, a scene can show where measured character positions sit relative to the hill.

**Hand off** the scene ID, source observation IDs, alignment, screenshot timing and unresolved differences.

## Capture a scene

1. Check for an existing instance. Ivan closes Redux. With Redux closed, double-click [Start-Redux-Scene-Probe.cmd](../game-bridge/Start-Redux-Scene-Probe.cmd) in game-bridge/. It uses the interpreter, debugger, HTTP and both probes. It loads slot 1 and pauses after one second. Use --no-slot for a normal boot or --check for a path check only.
2. Navigate to the desired view. Double-click [Capture-Scene.cmd](../game-bridge/Capture-Scene.cmd). It pauses Redux, samples without pressing any direction and restores the paused state. The ordinary Quick Slot launcher lacks the projection probe.
3. Look for the matching OBJ and PNG in 06-awareness/scenes/. Source observations go in 05-observation/observations/. Local JSON, screenshot and metadata go in 03-information/data/. If only terrain is available you get an observation without a scene. A marker-only capture means no usable surface was found.

From game-bridge/ run `node launchers/capture-scene.mjs --help` for options. The CLI requires paused Redux. Each attempt samples a separate VSync, up to four by default. --vsyncs sets the attempt limit. --screen-delay sets the number of extra VSyncs before each screenshot (default zero). Check alignment visually. The report distinguishes the selected frame's inputs from all attempted inputs.

For a temporary movement only when surface evidence is missing, use `node launchers/capture-scene.mjs Live-surface --allow-nudge`. This permits ten Right ticks. --do accepts an explicit sequence such as SELECT:6,NONE:54. Both run inside the temporary trial. If restoration fails, leave Redux paused and check the error before retrying. A missing or failing GTE handler requires the scene probe launcher.

## Scenes and assessments

Save each scene as one OBJ in `06-awareness/scenes/`. Keep all source OBJs in 05-observation/observations/. Use shared terrain coordinates, one named object per source and OBJ comments for provenance. Keep gaps and uncertain markers visible. An assessment compares a scene with a screenshot at a measured camera pose. Record the source frames, alignment, coverage and unexplained differences separately. The assessment is not part of the scene OBJ.

Pair a scene with a reference PNG in the same folder using exactly the same filename stem. Screenshots stay Git-ignored. Record the screenshot tick and the geometry capture tick separately.

Run `node 06-awareness/scene.mjs NewID First.obj Second.obj --screenshot path/to/reference.png` at `game-bridge/` with existing filenames. Omit --screenshot and its path for an unpaired scene. Use positive or relative position indices. Untextured points, lines and faces are supported. Source materials are omitted and inline RGB is preserved. Check axes, units and alignment first. Never combine local coordinates from different frames without registration.

## Comparing Tea Buddies with a paused reference

Run node experiments/pair.mjs 2 NONE:12 NONE:48, then replace the first NONE with RIGHT and LEFT in separate runs. Confirm the idle control matches. Run node experiments/browser-trial.mjs to collect deterministic browser views and a locked camera control. The separate Vite server uses the sibling game dependencies and Edge. It injects the test hook in memory.

Run node experiments/compare-views.mjs sessions/BROWSER sessions/RIGHT_PAIR sessions/LEFT_PAIR sessions/views.html using the printed directory names. Keep this self-contained report local. It contains frame images. Select a sample and click two landmarks to measure their separation. The 4:3 reference display and 50 Hz timing are assumptions. At 60 Hz the browser holds input for 14 simulation steps, about 7 ms shorter than the nominal reference press.

The tracker samples three screen bands. Treat missing values as unknown and disagreement as possible parallax. Validate the fixed camera series before interpreting timing. Pixel-write categories are not geometry counts.
