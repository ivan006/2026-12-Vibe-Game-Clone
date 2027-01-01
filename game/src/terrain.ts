// Bellwater Reach. Stamp a plan in X/Z, then lift each site by its level.
export const N = 64, side = N + 1, LIMIT = 0.68
const levels = [-0.65, 0, 0.2, 0.4, 0.6, 0.8, 1.8, 2.4, 3]
const plan = new Uint8Array(side * side)
// Centre, half extents, clipped corner, number of half-cell steps up.
export const tiers = [
  [-6, 6, 2, 1.5, 1, 4], // lighthouse headland
  [4, 8, 2, 1.5, 1, 3], // high orchard
  [8, 0, 3.5, 1.5, 1, 2],
  [-6, -1, 2, 2, 1, 2],
  [-3, -9, 4, 1, 1, 3],
  [8, -8, 1.5, 2, 1, 2],
]
const ridges = [
  [-11, 6, 1, 4, 1, 7], [-9, 10, 2, 1, 1, 8],
  [-4, 12, 2, 1, 1, 6], [7, 11, 3, 1, 1, 7],
  [10, 8, 1, 2, 1, 8], [12, 5, 1, 1, 1, 6],
  [-11, -5, 1, 3, 1, 7], [-9, -8, 1.5, 1, 1, 6],
  [2, -12, 3, 1, 1, 6], [5, -11, 1, 1, 1, 7],
  [6, 4.5, 1.5, 0.5, 0.5, 6],
]
export const pond = [-1, 10, 2, 2.5, 1]
function distance(x: number, z: number, [cx, cz, w, d, cut]: number[]) {
  const dx = Math.abs(x - cx) - w, dz = Math.abs(z - cz) - d
  return Math.max(dx, dz, (dx + dz + cut) / 2)
}
const island = [0, 0, 14.5, 14, 6]
const inlet = [14, -5, 4.5, 2, 1.5]
for (let k = 0; k < plan.length; k++) {
  const x = (k % side) / 2 - 16, z = Math.floor(k / side) / 2 - 16
  if (distance(x,z,island) > 0 || distance(x,z,inlet) <= 0 || distance(x,z,pond) <= 0) continue
  let level = 1
  for (const t of tiers) {
    const steps = Math.ceil(2 * Math.max(0, distance(x,z,t)))
    level = Math.max(level, 1 + t[5] - steps)
  }
  for (const r of ridges) {
    const gap = distance(x,z,r)
    if (gap <= 0.5) level = Math.max(level, gap <= 0 ? r[5] : 5)
  }
  plan[k] = level
}
export const heights = Array.from(plan, level => levels[level])
// Prefer the flatter diagonal to keep both directions of cut corners crisp.
function forward(k: number) {
  return Math.abs(heights[k] - heights[k+side+1]) < Math.abs(heights[k+1] - heights[k+side])
}
export function triangles(k: number) {
  const b = k+1, c = k+side, d = c+1
  return forward(k) ? [[k,b,d],[k,d,c]] : [[k,b,c],[b,d,c]]
}
export function sample(x: number, z: number) {
  const X = Math.max(0, Math.min(N, x*2+32)), Z = Math.max(0, Math.min(N, z*2+32))
  const i = Math.min(N-1, Math.floor(X)), j = Math.min(N-1, Math.floor(Z))
  const k = j*side+i, u = X-i, v = Z-j
  const a = heights[k], b = heights[k+1], c = heights[k+side], d = heights[k+side+1]
  const flip = forward(k)
  const left = flip ? u <= v : u+v <= 1
  const gx = 2 * ((flip ? !left : left) ? b-a : d-c)
  const gz = 2 * (left ? c-a : d-b)
  const h = flip || left ? a + (u*gx + v*gz)/2 : d + ((u-1)*gx + (v-1)*gz)/2
  return { h, gx, gz, grade: Math.hypot(gx,gz) }
}
export function ground(x: number, z: number) {
  return sample(x, z).h
}
const rim = Array.from({ length: 12 }, (_, i) => [
  0.32 * Math.cos((i * Math.PI) / 6),
  0.32 * Math.sin((i * Math.PI) / 6),
])
function safe(x: number, z: number) {
  const s = sample(x,z)
  return s.h >= 0 && s.h <= 0.801 && s.grade <= LIMIT
}
export function passable(x: number, z: number) {
  return safe(x,z) && rim.every(([a,b]) => safe(x+a,z+b))
}
export const trees = [
  [-8,5,0.92], [-4,7,0.84], [-3.5,5,0.8], [0.5,6.5,0.76],
  [6,8,1.02], [8,2,1.08], [-9,-0.5,0.93], [-6,-2.5,0.86],
  [7,-7,1.12], [-5,-9,0.87], [9,-9,0.78], [11,0,0.86],
]
