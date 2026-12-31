// Each triangle has one grade, shared by the renderer and movement.
const LIMIT = 0.68,
  N = 64,
  side = N + 1
const clamp = (v: number) => Math.max(0, Math.min(1, v))
// Distances to straight sides and clipped corners, in world units.
// Each tier is a level cap surrounded by a uniform-width shallow apron.
const tiers = [
  // center x,z, half-width/depth of top, corner cut, apron width, rise
  [-5.75, 5.75, 3.25, 2.75, 1.25, 1.5, 0.48],
  [-6, 6, 1.6, 1.25, 0.64, 1, 0.32],
  [5.55, 5.9, 3.15, 3.15, 1.6, 2, 0.79],
  [5.2, 5.3, 1.55, 1.1, 0.7, 1.15, 0.41],
  [-7, -4, 3, 1.75, 1, 1.5, 0.48],
  [6, -5, 2.75, 1.75, 1, 1.5, 0.45],
  [0, -9.75, 2, 1, 0.65, 1, 0.32],
]
function edge(x: number, z: number, t: number[]) {
  const a = Math.abs(x - t[0]),
    b = Math.abs(z - t[1])
  return Math.max(a - t[2], b - t[3], (a + b - t[2] - t[3] + t[4]) * Math.SQRT1_2)
}
// Flat-topped octagons. The last value selects the painted lower border.
const crags = [
  [-11.6, 4.9, 1.55, 2.45, 1.1, 1.45, 2.45, 1],
  [-9.7, 8.5, 1.45, 1.4, 0.85, 1.35, 2.12, 0],
  [-5.9, 11.8, 2.3, 1.45, 1, 1.5, 2.72, 0],
  [-3.35, 11.25, 1.05, 1.1, 0.65, 1.1, 1.68, 0],
  [5.9, 12.05, 1.95, 1.3, 0.84, 1.45, 2.15, 1],
  [10.9, 7.25, 1.55, 2.25, 1, 1.3, 2.8, 0],
  [11.7, 3.5, 1.25, 1.25, 0.85, 1.1, 1.88, 0],
  [11.4, -3.9, 1.45, 1.65, 0.9, 1.15, 2.05, 1],
  [-11.85, -3.5, 1.25, 1.95, 0.9, 1.35, 2.45, 0],
  [-7.2, -9.75, 1.65, 1.3, 0.85, 1.2, 1.8, 0],
  [6.2, -10.65, 2.1, 1.15, 0.8, 1.35, 2.2, 0],
]
function coast(x: number, z: number) {
  return Math.max(Math.abs(x), Math.abs(z), (Math.abs(x) + Math.abs(z) - 5.2) * 0.7071)
}
const pond = [1.12, 11.86, 2.46, 1.56, 0.9]
function hill(x: number, z: number) {
  const r = coast(x, z)
  let y = 0
  for (const t of tiers) y += t[6] * clamp(1 - edge(x, z, t) / t[5])
  return y * (1 - clamp((r - 14.5) / 1.15)) - 1.5 * clamp((r - 14.65) / 0.9)
}
const heights = Array.from({ length: side * side }, (_, k) =>
  hill((k % side) / 2 - 16, Math.floor(k / side) / 2 - 16),
)
function sample(x: number, z: number) {
  const X = x * 2 + 32,
    Z = z * 2 + 32,
    i = Math.min(63, Math.floor(X)),
    j = Math.min(63, Math.floor(Z)),
    k = j * side + i
  const u = X - i,
    v = Z - j,
    a = heights[k],
    b = heights[k + 1],
    c = heights[k + side],
    d = heights[k + side + 1]
  const lo = u + v <= 1,
    gx = 2 * (lo ? b - a : d - c),
    gz = 2 * (lo ? c - a : d - b)
  return {
    h: lo ? a + (u * gx + v * gz) / 2 : d + ((u - 1) * gx + (v - 1) * gz) / 2,
    gx,
    gz,
    grade: Math.hypot(gx, gz),
  }
}
function ground(x: number, z: number) {
  return sample(x, z).h
}
const rim = Array.from({ length: 12 }, (_, i) => [
  0.32 * Math.cos((i * Math.PI) / 6),
  0.32 * Math.sin((i * Math.PI) / 6),
])
function passable(x: number, z: number) {
  if (crags.some((t) => edge(x, z, t) < t[5] + 0.3)) return false
  if (coast(x, z) > 14.1 || sample(x, z).grade > LIMIT) return false
  return rim.every(([a, b]) => sample(x + a, z + b).grade <= LIMIT)
}
const trees = [
  [-7.8, 4.8, 0.98],
  [-3.1, 7.5, 0.84],
  [-1.8, 8.05, 0.94],
  [0.25, 9.15, 0.83],
  [2.82, 5.35, 1.02],
  [8.45, 1.7, 1.08],
  [-8.95, -0.55, 0.93],
  [-6.1, -4.8, 0.86],
  [7.3, -4.7, 1.12],
  [-9, -6, 0.87],
  [9, -7, 0.78],
]

export { ground, passable, trees, tiers, crags, pond, heights, N, side, sample, LIMIT }
