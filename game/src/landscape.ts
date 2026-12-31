import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { surface, disc } from './render'
import { crags, heights, N, side, sample, LIMIT } from './terrain'
import { land, stone, striped, cap } from './textures'
export function buildLandscape() {
  disc('209fb8', 0, -1.15, 0, 180, 0.2, 180)
  const mountains: Mesh[] = []
  for (const q of crags) {
    const [cx, cz, w, d, cut, run, rise, rail] = q
    function ring(expand: number) {
      const a = w + expand,
        b = d + expand,
        k = cut + (2 - Math.SQRT2) * expand
      return [
        [-a + k, b],
        [a - k, b],
        [a, b - k],
        [a, -b + k],
        [a - k, -b],
        [-a + k, -b],
        [-a, -b + k],
        [-a, b - k],
      ]
    }
    const top = ring(0),
      foot = ring(run)
    const vertices: number[] = [],
      uvs: number[] = [],
      faces: number[] = [],
      lid: number[] = [cx, rise, cz],
      coords: number[] = [0.5, 0.5],
      fan: number[] = []
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        n = vertices.length / 3
      const span = Math.max(
        1,
        Math.round(Math.hypot(foot[i][0] - foot[j][0], foot[i][1] - foot[j][1]) / 2.5),
      )
      for (const k of [i, j]) {
        const [x, z] = foot[k],
          [a, b] = top[k],
          u = k === i ? 0 : span
        vertices.push(cx + x, -0.06, cz + z, cx + a, rise, cz + b)
        uvs.push(u, 0, u, 1)
      }
      faces.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
      lid.push(cx + top[i][0], rise, cz + top[i][1])
      coords.push(0.5 + top[i][0] / (w * 2), 0.5 + top[i][1] / (d * 2))
      fan.push(0, j + 1, i + 1)
    }
    mountains.push(
      surface('bluff', vertices, uvs, faces, rail ? striped : stone),
      surface('summit', lid, coords, fan, cap),
    )
  }
  const turf = { v: [] as number[], u: [] as number[], i: [] as number[] },
    walls = { v: [] as number[], u: [] as number[], i: [] as number[] }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const k = j * side + i
      for (const [a, b, c] of [
        [k, k + 1, k + side],
        [k + 1, k + side + 1, k + side],
      ]) {
        const slope = sample(
          i / 2 - 16 + (a === k ? 0.16 : 0.34),
          j / 2 - 16 + (a === k ? 0.16 : 0.34),
        )
        const steep = slope.grade > LIMIT,
          t = steep ? walls : turf
        for (const n of [a, b, c]) {
          const x = (n % side) / 2 - 16,
            z = Math.floor(n / side) / 2 - 16,
            h = heights[n]
          t.i.push(t.v.length / 3)
          t.v.push(x, h, z)
          if (steep) {
            t.u.push((Math.abs(slope.gx) > Math.abs(slope.gz) ? z : x) / 3, 0.48 + h * 0.26)
          } else t.u.push(x / 32 + 0.5, z / 32 + 0.5)
        }
      }
    }
  surface('open slopes', turf.v, turf.u, turf.i, land)
  surface('rock cuts', walls.v, walls.u, walls.i, stone)
}
