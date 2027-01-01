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
  // Classify by the actual triangle, so a nearby peak in the other
  // half of this cell cannot turn a low bank into a cliff.
  const highest = flip
    ? Math.max(a,d,left ? c : b)
    : Math.max(b,c,left ? a : d)
  return { h, gx, gz, grade: Math.hypot(gx,gz), highest }
}
export function ground(x: number, z: number) {
  return sample(x, z).h
}
export const WATER_LEVEL = -0.22
export const PLAYER_RADIUS = 0.20
export const EDGE = N/4 - PLAYER_RADIUS
// Low banks remain climbable even where diagonal cuts increase the grade.
const MAX_GRADE = 1
function climbable(s: ReturnType<typeof sample>){
  return s.h<=0 || s.highest<=0.8 || s.grade<=MAX_GRADE
}
export function passable(x:number,z:number){
  if(Math.abs(x)>EDGE || Math.abs(z)>EDGE)return false
  return climbable(sample(x,z))
}
export function footHeight(x:number,z:number){
  return Math.max(ground(x,z), WATER_LEVEL-0.055)
}
export function travelFactor(x:number,z:number,ux:number,uz:number){
  const h=Math.max(0,ground(x,z))
  const next=Math.max(0,ground(x+ux*0.08,z+uz*0.08))
  const grade=Math.max(0,(next-h)/0.08)
  return 1/(1+3*grade*grade)
}
export function canStep(x:number,z:number,nx:number,nz:number){
  const from=ground(x,z),to=ground(nx,nz)
  if(to<=from+1e-8 || to<=0)return true
  // Check the face itself so walking diagonally cannot bypass a cliff.
  const mid=sample((x+nx)/2,(z+nz)/2)
  return climbable(mid) && passable(nx,nz)
}
export const trees = [
  [-8,5,0.92], [-4,7,0.84], [-3.5,5,0.8], [0.5,6.5,0.76],
  [6,8,1.02], [8,2,1.08], [-9,-0.5,0.93], [-6,-2.5,0.86],
  [7,-7,1.12], [-5,-9,0.87], [9,-9,0.78], [11,0,0.86],
]
