# reference-material.md — The 5 stages of awareness

Helping an AI see beyond screenshots is a labor of love. It helps us understand what it means to see in the first place. I call this framework **The 5 stages of awareness**. — Ivan

```
Our awareness system has 5 layers.

1. Run world
2. Scout for relevant info
3. Understand info to form observations
4. Compile observations into a situation
5. Compile situations into a worldview

In retrospect, this is completely backwards, but such is development.
Sometimes we push on.

The goal is to create a worldview (layer 5). A worldview is a
snapshot of the world. It is an OBJ file made up of situations.

A situation (layer 4) is also an OBJ file. It represents what the
player can see at any given moment. To build a worldview, the
player must move around the map collecting situations.

A situation is made up of observations (layer 3). Observations are
also OBJ files. Each represents a different kind of thing the player
can see. A tree or collection of trees might be one observation.
The visible terrain is another. Observations describe different
aspects of the same situation.

Observations are formed by interpreting scouted data (layer 2).
Scouted data is raw information collected for the purpose of making
observations. Its structure depends on what we are looking for.

Scouted data comes from world data (layer 1). World data consists
of the runtime variables made accessible through PCSX-Redux and Lua
while running Team Buddies.
```

- Quote by Ivan

Playing brings new parts of the world into view. **Scout** means searching the information already available. Walking around a hill changes what we can see. Selecting the terrain readings from that view is scouting.

1. [Run World](reference-material-01-run-world.md) — Run the game. Its runtime variables describe what is available to inspect at this moment. · [Folder](../reference%20material%20collection%20process/01-run-world/)
2. [Scout](reference-material-02-scout.md) — Search the available signals for what matters to a question. Keep the selected values as **raw data**. · [Folder](../reference%20material%20collection%20process/02-scout/)
3. [Understand](reference-material-03-understand.md) — Interpret the raw data and record what the evidence supports as **observations** (obj file). · [Folder](../reference%20material%20collection%20process/03-understand/)
4. [Situation](reference-material-04-situation.md) — Compile related observations into a **situation**. A buddy, a hill and their relative positions tell us what was happening together. · [Folder](../reference%20material%20collection%20process/04-situation/)
5. [Worldview](reference-material-05-worldview.md) — Compile situations across time and viewpoints into a **worldview**. Keep track of shared landmarks, gaps and contradictions. · [Folder](../reference%20material%20collection%20process/05-worldview/)

Run examples from `reference material collection process/`. Keep repeatable instructions in the stage guides and dated findings in [history.md](history.md). Separate measurements, hypotheses and Ivan’s judgement. Raw data, observations, situations and worldviews stay local and Git-ignored.

## Bridge layout

- [Launchers](../reference%20material%20collection%20process/launchers/) run Redux and coordinate [situation capture](reference-material-04-situation.md#capture-a-situation). Double-click the shortcuts in [reference material collection process](../reference%20material%20collection%20process/).
- [Experiments](../reference%20material%20collection%20process/experiments/) contains studies and comparisons. Run `npm.cmd test` from `reference material collection process/` for offline checks.
- Keep `sessions/`, `temp/`, `02-scout/raw-data/` and situation screenshots local.
