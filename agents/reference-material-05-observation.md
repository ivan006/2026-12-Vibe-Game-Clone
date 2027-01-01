# reference-material-05-observation.md — Observation

[The 7 steps of awareness](reference-material.md) · Step 5 of 7

An **observation** is what we understood from one witnessing, saved as a timestamped OBJ in `05-observation/observations/`. Use coloured cubes for measured centres. Leave unsupported geometry open. Keep observations separate from assets for Tea Buddies. Ivan handles staging and commits.

**Hand off** the OBJ name, source data ID, coordinate system and what the geometry establishes.

## Offline example

From `game-bridge/` with Node 22, use an unused timestamp. This example needs the local OA-006 capture. Both commands refuse to overwrite existing files.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain'
node 03-information/collect.mjs terrain $id 03-information/data/2026-12-31_18-27-33_OA-006_Height-grid/0.json
node 05-observation/observe.mjs "03-information/data/$id/terrain.json" $id
```

To reinterpret saved data, repeat only the second command with a fresh output ID. For projection, pass one full GTE frame. For motion, pass three sparse XYZ files in order (idle, Right at 18, Right at 54). Use the corresponding type name and JSON filename. New OBJs embed RGB values. Older OBJs may also have matching MTL files.

The default export shows marker cubes. Use --surface for a partial diagnostic mesh with packet evidence. Partial lattices produce only measured markers, with the failed completeness check recorded in the OBJ header.

## Export a terrain surface

From `game-bridge/`, run the following with an unused timestamp and a local terrain capture containing selected packets or the legacy OA-007 matched rows.

```powershell
$id = (Get-Date -Format 'yyyy-MM-dd_HH-mm-ss') + '_Terrain-surface'
node 05-observation/observe.mjs 03-information/data/2026-12-31_18-30-28_OA-007_Diagonals/match0.json $id --surface
```

The [surface map](../game-bridge/04-understanding/surface.mjs) preserves planar quads and complete triangle pairs, shares measured vertices and leaves unsupported cells open. Groups indicate height range per face. Packet matches establish prepared geometry only. No collision, texture or walkability claims.
