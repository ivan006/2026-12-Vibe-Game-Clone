# bridge-plan.md — Tea Buddies inspection plan

See [The 7 steps of awareness](../agents/reference-material.md) for the current observation workflow.

**Decision to make**  Which two changes will make the next Tea Buddies build visibly different during the first ten seconds of play?

Start with framing and terrain composition. The last pass changed movement and the HUD, but the island still felt much the same. Spend up to three hours collecting evidence before returning to the game. Stop earlier if the comparison already identifies two changes we can test.

## What we know

- Two idle runs matched across the sampled frames. Snapshot restoration matched the initial screen and CPU registers.
- In one Right trial sampled every two VSyncs, the first visible difference appeared at tick 6. The background kept shifting after release. We still need to separate camera follow, character travel and animation.
- One active refresh recorded 248,090 pixel writes, including 245,744 from polygons. Those numbers describe coverage. Primitive counts remain unknown.

## Work order

| Time | Task | Evidence required |
|---|---|---|
| 0–25 min | Compare views | Put idle, moving and stopped frames side by side. Preserve display aspect ratio, record any correction, and overlay a toggleable grid. Mark feet, head and nearby landmarks. |
| 25–65 min | Separate motion | Track background patches at several distances, excluding the HUD and runner. Track the runner’s feet independently. Plot both through release and flag disagreement between patches. |
| 65–85 min | Measure framing | Compare runner height as a percentage of picture height, foot position, visible ground above the runner and distance to the nearest route junction in apparent runner heights. Repeat in three views. |
| 85–125 min | Check primitive counts | Check whether the installed Redux build exposes per-frame command counts. Validate triangle, quad and texture classifications against a small original scene with known counts. If validation fails, retain the existing workload breakdown and move on. |
| 125–150 min | Check animation | Mark foot contacts, turn onset and landing on distinct rendered frames. Measure two complete strides where visible. Mark obscured or ambiguous events as unknown. |
| 150–180 min | Verify and hand off | Repeat the strongest finding, run bridge tests and write a one-page comparison with two proposed game changes and a check for each. |

## Repeatable experiment

1. Reuse a paused Redux instance. If needed, use Quick Slot 1 once and wait for auto-pause. Keep numbered saves untouched. Run from the bridge directory.
2. Run `node experiments/pair.mjs 2 NONE:12 NONE:8` for the idle control, then `node experiments/pair.mjs 2 RIGHT:12 NONE:8` to reproduce the first trial. Reject a mismatched baseline. If idle diverges, report its range before attributing changes to input.
3. Extend the release window until motion settles. Repeat in the opposite direction on clear ground. Record elapsed time using the measured refresh rate. Keep VSync ticks, distinct pictures and browser simulation steps separate.
4. Run the same input durations in Tea Buddies. Record player and camera positions directly in the browser to check the image estimates. Use a stationary camera trial to detect false camera movement.
5. Keep reports and captures in the bridge’s ignored sessions folder. Verify pause, released controls, logging off and restored starting state after each trial.

## How to read the results

Report measured values, estimates and unknowns separately. A background shift can include parallax. Screen distances depend on depth. A single picture cannot establish a world-space slope or field of view. If a point is unclear, mark it by hand or skip it.

## Return to development

For each of the two strongest findings, show the paired frames, the observed difference, one proposed change and how to retest it. First candidates are a more enclosed route through the island and a camera that settles predictably after release. Choose from the evidence. Keep Tea Buddies’ layouts and assets original.

At three hours, document any unresolved questions and resume game work. Reopen the bridge only when a specific design decision needs more evidence.

## OA-001 | Opening route

Keep the original decision above. Use Inspiration Engineering only where it resolves a design question. Can a change to hill placement make the opening route easier to explore without obscuring the first pickup?

- Observe local gameplay and check whether refresh-time projection readings identify a particular hill. Keep captures in ignored sessions. Record unknowns explicitly.
- Represent the visible relationships in an observation OBJ. Label inferred depth, unseen sides and alternate designs separately. Compare the current opening against an original variation in the Observation Sandbox.
- Apply the useful change in Tea Buddies with camera, controls and character scale held fixed. Check sight lines, traversal, all deliveries and restart. Leave preference open for Ivan.
- Stop when the new view and play test answer the question. Keep camera timing a separate experiment.
