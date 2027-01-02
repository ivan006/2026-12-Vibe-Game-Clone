# reference-material-04-situation.md — Situation

[The 5 stages of awareness](reference-material.md) · Stage 4 of 5

Compile related observations into a **situation**. A buddy, a hill and their relative positions tell us what was happening together.

Each observation OBJ gets its own OA number. The capture’s `meta.json` lists them under `observationIds`. Older captures share one OA number across several source files.

Keep the existing SC identifiers so each situation still pairs with its original screenshot and history.

**Hand off** the situation ID, source observation IDs, alignment, screenshot timing and unresolved differences.

## Capture a situation

1. Check for an existing instance. Ivan closes Redux. With Redux closed, double-click [Start-Redux-Situation-Probe.cmd](../reference%20material%20collection%20process/Start-Redux-Situation-Probe.cmd) in reference material collection process/. It uses the interpreter, debugger, HTTP and both probes. It loads slot 1 and pauses after one second. Use --no-slot for a normal boot or --check for a path check only.
2. Navigate to the desired view. Double-click [Capture-Situation.cmd](../reference%20material%20collection%20process/Capture-Situation.cmd). It pauses Redux, samples without pressing any direction and restores the paused state. The ordinary Quick Slot launcher lacks the projection probe.
3. Look for the matching OBJ and PNG in 04-situation/situations/. Source observations go in 03-understand/observations/. Local JSON, screenshot and metadata go in 02-scout/raw-data/. If only terrain is available you get an observation without a situation. A marker-only capture means no usable surface was found.

From reference material collection process/ run `node launchers/capture-situation.mjs --help` for options. The CLI requires paused Redux. Each attempt samples a separate VSync, up to four by default. --vsyncs sets the attempt limit. --screen-delay sets the number of extra VSyncs before each screenshot (default zero). Check alignment visually. The report distinguishes the selected frame's inputs from all attempted inputs.

When available, measured entity faces and their UVs are included alongside terrain and markers. Texture images and materials are not included. The observation JSON retains texture page and palette details.

For a temporary movement only when surface evidence is missing, use `node launchers/capture-situation.mjs Live-surface --allow-nudge`. This permits ten Right ticks. --do accepts an explicit sequence such as SELECT:6,NONE:54. Both run inside the temporary trial. If restoration fails, leave Redux paused and check the error before retrying. A missing or failing GTE handler requires the situation probe launcher.

## Situations and assessments

Save each situation as one OBJ in `04-situation/situations/`. Keep all source OBJs in 03-understand/observations/. Use shared terrain coordinates, one named object per source and OBJ comments for provenance. Keep gaps and uncertain markers visible. An assessment compares a situation with a screenshot at a measured camera pose. Record the source frames, alignment, coverage and unexplained differences separately. The assessment is not part of the situation OBJ.

Pair a situation with a reference PNG in the same folder using exactly the same filename stem. Screenshots stay Git-ignored. Record the screenshot tick and the geometry capture tick separately.

Run `node 04-situation/situation.mjs NewID First.obj Second.obj --screenshot path/to/reference.png` at `reference material collection process/` with existing filenames. Omit --screenshot and its path for an unpaired situation. Use positive or relative position indices. Untextured points, lines and faces are supported. Source materials are omitted and inline RGB is preserved. Check axes, units and alignment first. Never combine local coordinates from different frames without registration.

## Comparing Tea Buddies with a paused reference

Run node experiments/pair.mjs 2 NONE:12 NONE:48, then replace the first NONE with RIGHT and LEFT in separate runs. Confirm the idle control matches. Run node experiments/browser-trial.mjs to collect deterministic browser views and a locked camera control. The separate Vite server uses the sibling game dependencies and Edge. It injects the test hook in memory.

Run node experiments/compare-views.mjs sessions/BROWSER sessions/RIGHT_PAIR sessions/LEFT_PAIR sessions/views.html using the printed directory names. Keep this self-contained report local. It contains frame images. Select a sample and click two landmarks to measure their separation. The 4:3 reference display and 50 Hz timing are assumptions. At 60 Hz the browser holds input for 14 simulation steps, about 7 ms shorter than the nominal reference press.

The tracker samples three screen bands. Treat missing values as unknown and disagreement as possible parallax. Validate the fixed camera series before interpreting timing. Pixel-write categories are not geometry counts.
