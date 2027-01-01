# history.md — Game bridge

Use [the reference guide](reference-material.md) for current commands and the observation workflow. These notes describe particular captures and past decisions. Keep new results here and change the guide only when the procedure changes.

## Setup and diagnostic checks

Battle Hill was saved in slot 1 during testing. Verify the current slot before using it. One overdraw run reported 25 guest FPS and writes every other VSync.

With identity rotation, Z translation 256, H 128 and centre (160,120), (32,16,0) projects to (176,128). The second vertex lands at (144.5,128.5) before snapping. The GTE returns (144,128). The third doubles depth and halves scale. This is a synthetic arithmetic check. It does not identify a game camera, object or mesh. General depths require GTE reciprocal approximation and saturation tests before use.

In the tested save, polygon writes at taps 9 and 10 repeated taps 1 and 2. Tap 8 differed from the initial idle reading. Treat this as a workload pattern, not a measured angle or guaranteed return to the starting view.

## OA-001 | Around the bank

The local sandbox is sessions/oa001/sandbox.html. The artifact is a rotatable schematic. Three same-side views support the relationship between a grassy bank and a bending path. Depth, back, slope and walkability are unknown. The Tea Buddies experiment combines a shelf, a painted path and a tree. It does not isolate their effects. Ivan's verdict is stored only in the viewing browser.

The original local baseline is sessions/oa001-before.png. Keep it and the generated sandbox out of Git. With the matching saved scene paused, node experiments/hill-check.mjs samples aggregate GTE activity from temporary paired trials. Run node route-test.mjs in the game folder for the demo stages. Run node experiments/oa001.mjs in the bridge folder to assemble the local views. The text and metrics in this first study describe its original trials. Review them before replacing evidence.

On Ivan’s machine, see the two early shape studies in the Git-ignored file `agents/history-local.md`.

## OA-004 through OA-007 — Early measurements

OA-007 used ten Right ticks before the measured step.

| Map | Where to look | Result in the original sample |
|---|---|---|
| [Motion](../reference%20material%20collection%20process/03-understand/motion.mjs) OA-004 | Compare idle centres with Right at offsets 18 and 54. Match both displacements from idle. | 28 shifted by X −114 then −135, 7 by +21 then 0. Select unresolved. |
| [Projection](../reference%20material%20collection%20process/03-understand/projection.mjs) OA-005 | Compare GTE depth, filter to 640 × 238, group by rotation and translation, deduplicate within groups. | 873 samples, zero depth mismatches, 381 distinct in-frame samples in 15 groups. T3 overlapped a canopy. T2 and T4 overlapped a tank. Group numbers change between frames. |
| [Terrain](../reference%20material%20collection%20process/03-understand/terrain.mjs) OA-006 | Try projection PC 0x800AF6D8. Keep off-screen points. Verify a complete X/Z lattice with one height per site. Height = −Y. | 25 × 17 sites at spacing 512. Heights 0, 256, 384, 768, 1536, 1792, 2048. |
| [Diagonals](../reference%20material%20collection%20process/03-understand/diagonals.mjs) OA-007 | Compare changed GPU packet coordinates against that frame's projected grid. Check all four heights before classifying. | 109 planar quads. 52 bent triangle pairs all joined equal heights, 30 lower and 22 higher than the alternative. |

These are sample results. Equal height and shortest diagonal predict the same choice here. Seek a cell where neither diagonal joins equal heights before deciding which rule applies. No player, camera or terrain storage address has been confirmed.

The OA-007 diagnostic surface used 196 vertices, 109 quads and 104 triangles. Its replay uses previously matched packet data from a trial with ten Right ticks before the measured step.

## OA-008 — Transfer test, unchanged maps

Right 120 ticks, then Down 90 with capture steps between. Both views had zero depth mismatches and 361 sites on a 25 by 17 lattice with an unsampled 8 by 8 corner. The strict grid check rejected both, so interpretFrame skipped diagonals. The diagnostic OBJs show only measured centres. The gap does not establish missing terrain.

Running diagonals separately on local east0.json and south1.json (h plus data.points filtered to terrainPC) gave 57 and 38 equal-height pairs respectively. Two east cells were unresolved. Views overlap. Of 136 south sites beyond OA-006, three had height -256. Fully new cells included 62 planar quads and two bent pairs, both equal-height. Next test partial lattice detection without filling gaps or accepting arbitrary sparse points.

## OA-009 — Camera rotation

One Select tap retained all 425 original terrain sites and added 72. Depth matched before and after. The strict grid check rejected the 497-site view. Check sampling coverage before interpreting gaps. The experiment did not establish an exact rotation angle.

## OA-011 — Screen projection accuracy

OA-011 compared camera predictions with recorded screen coordinates. Keep screenshots local.

The [camera map](../reference%20material%20collection%20process/03-understand/camera.mjs) projects 425 earlier OBJ centres using one measured terrain transform per view and the GTE division routine. Recorded depth and screen XY are withheld until scoring. All 425 coordinates matched in each view, with 127 and 123 inside the frame. Rotation exposed 72 more sites beyond the OBJ. The separate per-input check matched 873 and 914 projection samples. These tests check projection given measured transforms. They do not establish camera movement rules, visibility or pixel colour. OA-009 took screenshots before the sampled steps.

## OA-012 — Non-terrain candidates

Use the entities type with collect.mjs and observe.mjs to create a marker OBJ from a single capture.

[Selection](../reference%20material%20collection%20process/02-scout/entities.mjs) keeps 0x800B0360 rows and one terrain reference transform. Other rendering paths remain unexplored. [Interpretation](../reference%20material%20collection%20process/03-understand/entities.mjs) checks screen XY and depth, groups by transform and converts pivots and points into terrain space. Link pivots within 512 units transitively as a working hypothesis. At 400 units the tallest tree-like pair separates. Cluster and part numbers are local labels. Only unique exact sets of local coordinates count as matches. No faces or identities are inferred.

In OA-009, 11 of 15 groups repeated after rotation with pivot differences below 1.4 units. C1 and C3 overlapped trees. C2 was mostly outside the picture. C4 overlapped the tank area, with nine groups before and five after. Four unmatched groups cannot be attributed to camera rotation alone. Compare against idle and movement trials.

## OA-013 — Paired movement and packet evidence

[Entity study](../reference%20material%20collection%20process/03-understand/entity-study.mjs) compares unique matching local point sets across idle and Right from the same state. Use matched ticks with terrain and entity samples in both trials. Some VSyncs split a frame. At tick 15 all 15 parts matched. Six stayed still. A single yaw of about −44.7° and translation fit C4’s nine pivots within 1.30 units. This supports common movement, not a definitive object ID.

Right tick 15 yielded 33 triangle and 41 quad packet candidates within parts, none spanning parts and 14 ambiguous matches. Only changed screen words in single-polygon packets count. Idle zeros do not mean absent geometry. The OBJ uses points for stationary pivots and comparison lines for paired positions.

## OA-014 — Ambiguous corners

[Packet selection](../reference%20material%20collection%20process/02-scout/entity-packets.mjs) retains opcode and screen coordinates only. [Audit](../reference%20material%20collection%20process/03-understand/ambiguity.mjs) separates repeated corners, within-part pixel collisions and cross-part collisions in that order. At Right tick 15, 74 of 88 matched uniquely. Assuming one part per polygon would narrow seven more to one possibility. Seven remain unresolved. Do not silently promote conditional matches.

Ticks 15, 16 and 38 had 14, 23 and 10 ambiguous packets. All used textured opcodes 0x34 or 0x3C. UV values were not retained. Test ordered texture corners across views on known matches first. Account for seams and repeated mappings.

## OA-015 — UV evidence for connectivity

[Selection](../reference%20material%20collection%20process/02-scout/entity-packets.mjs) saves packed UV words, palette and page from changed textured packets. [Evaluation](../reference%20material%20collection%20process/03-understand/uv-check.mjs) learns only from unique screen matches in two directions and tests the third direction at ticks 15, 16, 38. Run validate.mjs in the local OA-015 data folder. Up was incomplete after probe errors and excluded.

Ordered UVs narrowed 27/47 Right, 3/12 Left and 12/24 Down ambiguous packets. Among 603 screen-unique packets we could predict 149 fully, with six disagreements, all on Left. Local coordinates are compared, not persistent object IDs. Repeated frames are correlated. Treat UVs as supporting evidence only. No inferred faces were exported.

## SC-001 — Composition

SC-001 combines OA-010 terrain, four OA-016 candidate marker observations and OA-013 pivot comparisons. [Field study](../reference%20material%20collection%20process/04-situation/field-study.mjs) uses OA-015 RIGHT15 data in terrain coordinates. The terrain is from another trial. The nine yellow lines connect states, not trajectories. Coral markers lack a unique polygon match. Blue and green indicate supported sample points in the moving and stationary groups respectively. Colours require OBJ vertex colour support.

## SC-001 — Screenshot assessment

Run `node 04-situation/pair-situation.mjs` from the root with the original SC-001 OBJ, OA-015 RIGHT15 and OA-016 replay screenshots. Open SC-001-pair.html in the local OA-016 data folder. Keep the embedded shots ignored. The report is a comparison aid, separate from the scene OBJ.

Tick 18 gave the strongest average colour contrast across projected group boundaries among ticks 13–18 (sampled two pixels either side of convex hulls). This is a pairing heuristic across replays, not a measured universal delay. Only five C2 centres are on screen. The camera check rounded marker centres to integer terrain coordinates. 261/276 exactly matched Redux and 15 differed by one native pixel, including off-screen samples. Terrain footprint covers 89.5% of the image before visibility tests. It is not a similarity score.

The foreground trees and tank align visually. Several road edges follow the grid. Fence detail and leafy patches lack separate representation. Check draw evidence before interpreting them as independent objects. The upper edge includes coverage gaps in the older terrain sample.

## OA-017 — Zigzag control

SC-001's nine line pairs match the idle and Right pivots at tick 15 within 0.00005 per coordinate. They compare states. OA-017 is a separate path sampled every six VSyncs over Right, Down, Right, Down, Right (18 ticks each). The GTE probe failed to start. In this save, signed 16-bit RAM word index 557570 and the following two words tracked a candidate base position. Its X/Z displacement matched P11 within two units at ticks 15 and 16. The vertical offset was about 85 units. Verify again on other saves. Three landmark triples (790698, 794236, 791064) stayed fixed. The idle control held the starting position through tick 90. See path.json and control.json in the ignored OA-017 folder.

## OA-018 and SC-002 — Controlled zigzag

Two 90-tick trials from the same state produced 45 complete samples each. All 15 pivots stayed fixed in the idle run. Six stayed fixed and nine moved in the Right, Down, Right, Down, Right run. Each input lasted 18 ticks. SC-002 lines join successive pivot samples. SC-001 lines compare two states.

## Scene overlap check

Compared terrain-surface OBJ vertices at identical X/Z positions. SC-001, both SC-002 variants, SC-003 and SC-004 shared 196 sites with matching heights. Repeated coverage does not establish independent captures. SC-005 shared 20 sites with SC-004 and all 20 heights matched. SC-007 through SC-010 had no exact shared surface sites with any other tested scene. SC-006 used markers and was excluded. No overlap means alignment is unverified, not necessarily wrong.

## Earlier inspection plan

This section records the original browser comparison plan. Its time budget and work order applied to that experiment. Follow the current request for new work.

**Decision to make**  Which two changes will make the next Tea Buddies build visibly different during the first ten seconds of play?

Start with framing and terrain composition. The last pass changed movement and the HUD, but the island still felt much the same. Spend up to three hours collecting evidence before returning to the game. Stop earlier if the comparison already identifies two changes we can test.

### What we know

- Two idle runs matched across the sampled frames. Snapshot restoration matched the initial screen and CPU registers.
- In one Right trial sampled every two VSyncs, the first visible difference appeared at tick 6. The background kept shifting after release. We still need to separate camera follow, character travel and animation.
- One active refresh recorded 248,090 pixel writes, including 245,744 from polygons. Those numbers describe coverage. Primitive counts remain unknown.

### Work order

| Time | Task | Evidence required |
|---|---|---|
| 0–25 min | Compare views | Put idle, moving and stopped frames side by side. Preserve display aspect ratio, record any correction, and overlay a toggleable grid. Mark feet, head and nearby landmarks. |
| 25–65 min | Separate motion | Track background patches at several distances, excluding the HUD and runner. Track the runner’s feet independently. Plot both through release and flag disagreement between patches. |
| 65–85 min | Measure framing | Compare runner height as a percentage of picture height, foot position, visible ground above the runner and distance to the nearest route junction in apparent runner heights. Repeat in three views. |
| 85–125 min | Check primitive counts | Check whether the installed Redux build exposes per-frame command counts. Validate triangle, quad and texture classifications against a small original scene with known counts. If validation fails, retain the existing workload breakdown and move on. |
| 125–150 min | Check animation | Mark foot contacts, turn onset and landing on distinct rendered frames. Measure two complete strides where visible. Mark obscured or ambiguous events as unknown. |
| 150–180 min | Verify and hand off | Repeat the strongest finding, run bridge tests and write a one-page comparison with two proposed game changes and a check for each. |

### Repeatable experiment

1. Reuse a paused Redux instance. If needed, use Quick Slot 1 once and wait for auto-pause. Keep numbered saves untouched. Run from the bridge directory.
2. Run `node experiments/pair.mjs 2 NONE:12 NONE:8` for the idle control, then `node experiments/pair.mjs 2 RIGHT:12 NONE:8` to reproduce the first trial. Reject a mismatched baseline. If idle diverges, report its range before attributing changes to input.
3. Extend the release window until motion settles. Repeat in the opposite direction on clear ground. Record elapsed time using the measured refresh rate. Keep VSync ticks, distinct pictures and browser simulation steps separate.
4. Run the same input durations in Tea Buddies. Record player and camera positions directly in the browser to check the image estimates. Use a stationary camera trial to detect false camera movement.
5. Keep reports and captures in the bridge’s ignored sessions folder. Verify pause, released controls, logging off and restored starting state after each trial.

### How to read the results

Report measured values, estimates and unknowns separately. A background shift can include parallax. Screen distances depend on depth. A single picture cannot establish a world-space slope or field of view. If a point is unclear, mark it by hand or skip it.

### Return to development

For each of the two strongest findings, show the paired frames, the observed difference, one proposed change and how to retest it. First candidates are a more enclosed route through the island and a camera that settles predictably after release. Choose from the evidence. Keep Tea Buddies’ layouts and assets original.

At three hours, document any unresolved questions and resume game work. Reopen the bridge only when a specific design decision needs more evidence.

### OA-001 | Opening route

Keep the original decision above. Use Inspiration Engineering only where it resolves a design question. Can a change to hill placement make the opening route easier to explore without obscuring the first pickup?

- Observe local gameplay and check whether refresh-time projection readings identify a particular hill. Keep captures in ignored sessions. Record unknowns explicitly.
- Represent the visible relationships in an observation OBJ. Label inferred depth, unseen sides and alternate designs separately. Compare the current opening against an original variation in the Observation Sandbox.
- Apply the useful change in Tea Buddies with camera, controls and character scale held fixed. Check sight lines, traversal, all deliveries and restart. Leave preference open for Ivan.
- Stop when the new view and play test answer the question. Keep camera timing a separate experiment.

## Worldview coverage check — 2027-01-01

Across 11 saved scene OBJs, both SC-002 variants and SC-003 reuse the SC-001 terrain source. SC-004 adds no sites. SC-005 shares 20 sites and 11 complete faces with SC-001, with 102 additional sites and no conflicting heights. SC-006 lacks a surface. SC-007 through SC-010 have no common sites with earlier captures. The closest measured SC-009 and SC-010 sites are 512 units apart, one observed grid interval. Try an intermediate capture and require shared faces on both sides before linking them. No player route or common origin inferred.

## Terrain points across views — 2027-01-01

The raw site check found a common 425-point rectangle across the OA-009 camera turn and 153 matching points across OA-021 and OA-022. OA-024, OA-026, OA-027 and OA-028 form a chain of three 17-point lines with 3, 2 and 2 distinct heights respectively. All five comparisons changed transforms without height disagreements. This supports consistent coordinates in these trials. The face-only coverage report misses these lines. Keep lines separate from face evidence.

## Boundary check — 2027-01-01

Across 12 saved captures, OA-024 → OA-026 → OA-027 → OA-028 (SC-007 through SC-010) passed three boundary checks in +Z, +X and −Z order in raw coordinates. Each 17-point line has a measured row one grid interval away on each side. Five comparisons involving short three-point lines failed the boundary check. This establishes sample adjacency only. The player path, mesh connectivity and a link from SC-010 to SC-007 remain unverified.

## Scout 01 — 2027-01-01

Slot 1, controlled movement. From the fenced bend, crossed the pond, followed the path past the brown clearing and blue building, passed crates and returned to the fence. Local inputs, ticks and filtered measurements in reference material collection process/02-scout/raw-data/2027-01-01_Scout-01/. Across 23 samples the union grew from 425 to 1,817 horizontal sites without conflicting heights. Consecutive samples shared at least 225 sites. The last view matched all 425 initial sites across seven heights with a changed transform. This confirms a return to the sampled region, not the same player position or complete level coverage. Redux left paused with zero projection hooks.

## Scout 01 coverage replay

The 49 × 41 bounding rectangle contains 128 sites measured once, 1,689 repeated sites and 192 unseen sites. No height conflicts. The lower-right gap spans 128 sites and the lower-left gap 64. Captures lack player positions. The blue outline follows the measurement footprint.

## Scout 02 — 2027-01-01

Cumulative replay 2027-01-01_Scout-02 retains the 23 Scout 01 samples plus ten new ones. Down past the blue building filled 128 missing sites by sample 26. Moving left filled the last 64 by sample 31. All 2,009 sites in the original bounds were measured, plus 536 beyond. The 65 × 49 expanded rectangle has 640 unseen sites and no recorded height conflicts. Stopped near the yellow building after taking damage. Redux paused, no hooks. No whole-level coverage claim.

## Buddy control — 2027-01-01

Local trial 02-scout/raw-data/2027-01-01T07-48-21-380Z_Buddy-control/ used the same paused baseline for six runs. With and without Triangle 6 plus 60 released ticks, compare 24 ticks of idle, Left and Right. Original view inconclusive. After switching, one nine-part group matched uniquely in all three trials and projected over the blue buddy. Its mean X shifted −992 and +1053 relative to idle. Groups 7, 7, 5 respectively. Same shape set in OA-028 group 4. Colour reflects group order only. Restoration verified by CPU registers, pause and zero hooks.

## Partial buddy tracking — 2027-01-01

OA-009 camera turn retained five of nine parts. The median shared-part shift was 0.34 horizontal units. The earlier switched-buddy trials gave X shifts of −1022 and +982 using this estimator. The original full-centroid measurements above use a different method. Live Buddy-turn recovered all nine after movement but missed intermediate frames. Two runs ended with HTTP 500 starting the projection probe. Both restored paused CPU state and released all hooks. Combined movement and turn still needs a complete live trial.

## Focused probe stress test — 2027-01-01

Old full scan returned HTTP 500 at start. After a fresh Quick Slot 1 launch, 100 focused requests completed with 39,000 rows. 51 had terrain, 79 had entity samples, 49 had both and 19 were quiet. Four subsequent idle/turn and Right comparisons completed. Paused register state restored and hooks released. Restarting Redux also changed conditions, so the original fault remains unproven. Grouping nearby entities still limits tracking.

## Buddy beside bench — 2027-01-01

Local 02-scout/raw-data/2027-01-01T07-59-49-906Z_Buddy-neighbors/ used six restored runs. Triangle 6, release 84, Select or idle 6, release 54, then Left, idle or Right for 18. The nine-part sequence from Buddy-control switch-NONE group 7 matched once per view, including two 19-part proximity groups. All six projected bounds covered the controlled figure near the pond. Both idle estimates rounded to X 4036, Z 14610 despite rotation. One neighbouring figure shared eight part signatures. The estimator identifies a previously calibrated appearance, not control ownership after another switch. Starting registers and pause restored, no hooks.

## Buddy route — 2027-01-01

The 2027-01-01T08-02-18-850Z_Buddy-route trial recorded 16 samples after switching buddies. Eight contained a unique full match. Samples 7 through 14 lacked one. The temporary trial restored the initial register state and paused Redux with zero hooks.
