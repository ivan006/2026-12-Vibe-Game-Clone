# reference-material-05-worldview.md — Worldview

[The 5 stages of awareness](reference-material.md) · Stage 5 of 5

Compile situations across time and viewpoints into a **worldview**. Keep track of shared landmarks, gaps and contradictions.

The live worldview compiler keeps measured entity faces and UVs grouped by source situation.

A **worldview** is what we understand about the whole world across multiple situations. The first [terrain tool](../reference%20material%20collection%20process/05-worldview/terrain.mjs) combines two named OBJ surfaces in a shared coordinate system.

From `reference material collection process/`, run `node 05-worldview/terrain.mjs --demo` for an original test hill, or `node 05-worldview/terrain.mjs A.obj TerrainA B.obj TerrainB` with your own files and exact OBJ object names. Outputs stay local under `05-worldview/worldviews/`. Blue marks the first view, gold the overlap and green the second. Boundary vertices are split for colour.

The tool requires one exact shared face, rejects conflicting heights and leaves missing faces open. It assumes matching axes, scale and triangulation. It cannot infer camera alignment or resolve alternate subdivisions. A repeated view adds no coverage.

For example, if two views show the same hill, check that several fixed points line up before treating it as one place. Keep moving characters tied to their capture times. Leave unseen ground unknown.

Run `node 05-worldview/coverage.mjs` from `reference material collection process/` to compare saved situations offline. It checks named terrain surfaces in filename order. New sites are relative to one earlier match. For disjoint samples, gap is the shortest horizontal distance to an earlier measured site in OBJ units. A small gap alone cannot establish alignment.

**Hand off** the situation IDs, shared landmarks, areas still unseen and any contradictions. Keep repeatable commands and safeguards here. Append experiment IDs, input conditions, measurements, limitations and open questions to [history.md](history.md). Preserve earlier findings when a later trial changes the conclusion.

Use `node 05-worldview/sites.mjs` to compare saved raw terrain samples before concluding that situations are separate. A shared line can indicate adjacent samples. Only the face check establishes overlapping measured surface coverage.

In the site report, `neighbor` gives the direction from the first sample to the second in raw X/Z coordinates. Require matching heights along a continuous line, samples on opposite sides and a complete row behind each side. Null means this test did not establish an edge. OBJ export reverses Z.

## Coverage replay

Run `node 05-worldview/survey.mjs 2027-01-01_Scout-01` from `reference material collection process/`. The command reads numbered JSON samples in time order and refreshes the local HTML replay in `05-worldview/worldviews/`. Blue outlines the current sample. Repeats can include stationary frames. Unseen sites are counted only within the final sample bounds across the session.

The replay displays a buddy estimate only when a sample has a verified match. Purple dots show earlier estimates. The white ring marks the current estimate. Missing positions stay blank.
