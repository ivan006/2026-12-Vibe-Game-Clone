# AGENTS.md

- [Game bridge](game-bridge/agent.md) covers Redux, controls, experiments and observation maps. Start here for reference work. Ivan manages closing Redux.
- [Game index](game/AGENTS.md) covers Tea Buddies development and aesthetics.

[Five stages](game-bridge/agent.md#five-stage-observation-workflow) — Runtime variables → observation type maps (observation-type-maps/) → selected observation data (ignored observation-data/) → observation interpretation maps (observation-interpretation-maps/) → final OBJ observations (observations/). A worldview is one OBJ collecting multiple observation OBJs in a shared coordinate system. Store it in worldviews/. Keep game assets original. Leave staging and commits to Ivan.
