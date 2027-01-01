# reference-material.md — The 7 steps of awareness

Helping an AI see beyond screenshots is a labor of love. It helps us understand what it means to see in the first place. I call this framework **The 7 steps of awareness**. — Ivan

**Exploration** happens through play. Walking around a hill gives us a new view and helps our Worldview grow. Searching the data from that view for terrain points is **Hunt**.

When you learn something at any step, leave the next AI enough to follow your reasoning. Keep repeatable instructions here and dated findings in [history.md](history.md). Separate measurements, guesses and Ivan’s judgement.

Run the examples from `game-bridge/`. The folder links open the code and outputs for each step.

1. [World](reference-material-01-world.md) — The runtime variables are everything the running game makes available to us at a given moment. · [Folder](../game-bridge/01-world/)
2. [Hunt](reference-material-02-hunt.md) — We search the data we already have for signals relevant to a question. An observation type map tells us where to look. · [Folder](../game-bridge/02-hunt/)
3. [Information](reference-material-03-information.md) — The raw values we selected become the observation data for that question. · [Folder](../game-bridge/03-information/)
4. [Understand](reference-material-04-understand.md) — We use an observation interpretation map to work out what those values mean, such as which points form a slope. · [Folder](../game-bridge/04-understand/)
5. [Observation](reference-material-05-observation.md) — What we understood from one feature, saved as an OBJ. We leave gaps where the evidence ends. · [Folder](../game-bridge/05-observation/)
6. [Awareness](reference-material-06-awareness.md) — We bring observations together in a scene to see how they relate, such as where a character stands beside a hill. · [Folder](../game-bridge/06-awareness/)
7. [Worldview](reference-material-07-worldview.md) — We build an understanding of the wider world across scenes, keeping track of what agrees, what conflicts and what remains unknown. · [Folder](../game-bridge/07-worldview/)

## Bridge layout

- [Launchers](../game-bridge/launchers/) run Redux and coordinate [scene capture](reference-material-06-awareness.md#capture-a-scene). Double-click the shortcuts in [game-bridge](../game-bridge/).
- [Experiments](../game-bridge/experiments/) contains studies and comparisons. Run `npm.cmd test` from `game-bridge/` for offline checks.
- Keep `sessions/`, `temp/`, `03-information/data/` and scene screenshots local.
