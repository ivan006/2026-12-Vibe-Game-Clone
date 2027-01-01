# reference-material.md — The 5 stages of awareness

Helping an AI see beyond screenshots is a labor of love. It helps us understand what it means to see in the first place. I call this framework **The 5 stages of awareness**. — Ivan

Playing brings new parts of the world into view. **Scout** means searching the information already available. Walking around a hill changes what we can see. Selecting the terrain readings from that view is scouting.

1. [Run World](reference-material-01-run-world.md) — Run the game. Its runtime variables describe what is available to inspect at this moment. · [Folder](../game-bridge/01-run-world/)
2. [Scout](reference-material-02-scout.md) — Search the available signals for what matters to a question. Keep the selected values as **raw data**. · [Folder](../game-bridge/02-scout/)
3. [Understand](reference-material-03-understand.md) — Interpret the raw data and record what the evidence supports as **observations**. · [Folder](../game-bridge/03-understand/)
4. [Situation](reference-material-04-situation.md) — Compile related observations into a **situation**. A buddy, a hill and their relative positions tell us what was happening together. · [Folder](../game-bridge/04-situation/)
5. [Worldview](reference-material-05-worldview.md) — Compile situations across time and viewpoints into a **worldview**. Keep track of shared landmarks, gaps and contradictions. · [Folder](../game-bridge/05-worldview/)

Run examples from `game-bridge/`. Keep repeatable instructions in the stage guides and dated findings in [history.md](history.md). Separate measurements, hypotheses and Ivan’s judgement. Raw data, observations, situations and worldviews stay local and Git-ignored.

## Bridge layout

- [Launchers](../game-bridge/launchers/) run Redux and coordinate [situation capture](reference-material-04-situation.md#capture-a-situation). Double-click the shortcuts in [game-bridge](../game-bridge/).
- [Experiments](../game-bridge/experiments/) contains studies and comparisons. Run `npm.cmd test` from `game-bridge/` for offline checks.
- Keep `sessions/`, `temp/`, `02-scout/raw-data/` and situation screenshots local.
