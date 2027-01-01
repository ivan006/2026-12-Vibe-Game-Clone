# game-aesthetic.md

## Overview

Use Team Buddies as a reference for playful, low-poly squad action. Keep characters readable in groups. Use geometry for silhouettes and flat repeating textures for detail.

Define footprints in terrain, build meshes in landscape, paint surfaces in textures and place props in scenery. Keep collision aligned with the visible slopes. Check routes while carrying a crate.

## Player character

One capsule body with a painted face, detached gloves and boots. Keep the shadow level even on slopes. Horizontal body scale is 85% of vertical scale. Collision radius is 0.20.

## Walkable hills

Bellwater Reach reads its elevations from game/public/heightmap.png. Use the same diagonal selection for rendering and movement. Keep walkable rises to 0.2 per half-unit step. Shallow slopes around flat plateaus. Use straight edges, 45° corner cuts and smaller tiers on top.

## Mountains

Same shape, taller and steeper. Allow slow uphill travel on low banks whose three vertices are at or below 0.8. Block mountain faces above 45 degrees. Climbable slopes reduce speed by the uphill grade squared using 1 / (1 + 3 × grade²). Cross-slope and downhill travel keep normal speed. Group peaks around passes and sheltered openings. Paint rock streaks, grass fringes and rail motifs directly onto faces.

## Grass and foliage

Use green gradients and clusters of painted leaves. Keep routes legible.

## Paths and borders

Wrap shallow slopes with tiled cobbles. Vary colours between tiers.

## Trees

Short tapered trunks and broad, faceted crowns. Leave sightlines open.

## Water

Bellwater Reach uses one turquoise water plane beneath the inlet, pond and coast. The runner wades at normal speed with feet at most 0.055 units below the waterline. Shorelines leading to level ground stay passable. The map edge alone limits horizontal travel across open water.

## Crates

Gold crates with bold contrasting markings. Readable from above and while carried.

## Beacon (temporary test objective)

Central circular platform with three visible power indicators and a victory beam.

## Lighthouse

Striped landmark on the raised western plateau.

## Flags

Small red and cream route markers.

## Camera

The camera uses runner scale 0.36, height 7.6, distance 6.2, target height 0.22, look-ahead 0, tracking 1 and vertical FOV 0.54 radians (0.76 in overview). Velocity adds a small directional lead. F opens tuning. Maintain the follow angle when scenery blocks the player.

## HUD

Compact prompts and progress indicators. Keep the play area clear.

## Painting terrain

Edit game/public/heightmap.png at 65 × 65 with a hard one-pixel pencil. Use opaque RGB, no smoothing. Save and refresh the game. Top is +Z, right is +X. Centre (32,32) is the world origin. Each pixel spans half a world unit. Coordinates start at zero.

| RGB | Height |
| --- | ---: |
| #2088cc | -0.65 |
| #287040 | 0 |
| #50ae46 | 0.2 |
| #a4df56 | 0.4 |
| #ffda42 | 0.6 |
| #ff922b | 0.8 |
| #965738 | 1.8 |
| #aaaabb | 2.4 |
| #ffffff | 3 |

Blue means water, including at the edge. Preserve accessible ground at spawn (32,38), beacon (32,26) and crates (22,32), (42,32), (38,16). Paving, sand, props and mission coordinates remain separate. Run the delivery check after changing routes.
The original height grid uses Bellwater Reach artwork. Other grids use elevation tints and cobbled low banks derived from terrain triangles. Painted ground cover overrides the meadow. Keep every summit vertex at its source elevation. Use flat shading per face and solid summit grass without radial highlights. Triangles wholly in that band form the grassy summit. Mixed triangles meet it at a continuous grass fringe. Preserve height samples and collision when changing materials.

For cells with all four heights above 1, prefer the diagonal with the greater sum of endpoint elevations. Ties and other cells retain the flatter split.

## Editable textures

Edit the PNG files under game/public/textures and refresh the game. Keep the filenames and use the original dimensions for pixel art. Changes affect every world. The saved world layer images remain separate.

- runner.png (128 × 128) wraps around the character, with the face in the centre.
- bark.png (32 × 32) and leaves.png (64 × 64) wrap around trunks and crowns.
- cliff.png and cliff-rail.png (128 × 128) tile sideways. The upper band supplies the grassy fringe.
- summit.png (128 × 128) covers mountain tops.
- path-amber.png and path-slate.png (64 × 64) repeat across paths and banks.
- grass.png (1024 × 1024) is the meadow base below painted ground cover and procedural details.