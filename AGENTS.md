# AGENTS.md

- [Game bridge](game-bridge/agent.md) covers Redux, controls and observation maps. Start here for reference work. Ivan manages closing Redux.
- [Bridge history](game-bridge/history.md) records experiments, results and unresolved questions.
- [Game index](game/AGENTS.md) covers Tea Buddies development and aesthetics.

[Five stages](game-bridge/agent.md#five-stage-observation-workflow) — Runtime variables → observation type maps (observation-type-maps/) → selected observation data (ignored observation-data/) → observation interpretation maps (observation-interpretation-maps/) → final OBJ observations (observations/). A scene is one OBJ collecting multiple observation OBJs in a shared coordinate system. Store the scene and matching reference screenshot together in scenes/ with identical stems (.obj and .png). Keep PNGs local. An assessment compares a scene with a reference screenshot. Keep game assets original. Leave staging and commits to Ivan.
