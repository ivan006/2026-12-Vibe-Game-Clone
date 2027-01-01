export const N = 64, side = N + 1, LIMIT = 0.68
export const heights: number[] = []
// On summit cells the higher diagonal carries the ridge across both faces.
// Preserve the flatter split for ties, cliffs and walkable ground.
function forward(k: number) {
  const a=heights[k], b=heights[k+1], c=heights[k+side], d=heights[k+side+1]
  if (Math.min(a,b,c,d)>1 && Math.abs((a+d)-(b+c))>1e-8) return a+d>b+c
  return Math.abs(a-d)<Math.abs(b-c)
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
export const WATER_LEVEL = -0.22
export const PLAYER_RADIUS = 0.20
export const EDGE = N/4 - PLAYER_RADIUS
export function passable(x:number,z:number){
  return Math.abs(x)<=EDGE && Math.abs(z)<=EDGE
}
// Wading keeps the runner's head and hands clear of the surface.
export function footHeight(x:number,z:number){
  return Math.max(ground(x,z), WATER_LEVEL-0.21)
}
export function travelFactor(x:number,z:number,ux:number,uz:number){
  const h=footHeight(x,z)
  // Sample along the direction of travel so traversing a contour stays fast.
  const grade=Math.max(0,(footHeight(x+ux*0.08,z+uz*0.08)-h)/0.08)
  const depth=Math.max(0,Math.min(1,(WATER_LEVEL-h)/0.21))
  return (1-0.47*depth)/Math.hypot(1,grade)
}
export const trees = [
  [-8,5,0.92], [-4,7,0.84], [-3.5,5,0.8], [0.5,6.5,0.76],
  [6,8,1.02], [8,2,1.08], [-9,-0.5,0.93], [-6,-2.5,0.86],
  [7,-7,1.12], [-5,-9,0.87], [9,-9,0.78], [11,0,0.86],
]
