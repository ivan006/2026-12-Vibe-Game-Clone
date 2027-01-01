import { drawArt } from './art'
import { Color3 as C } from '@babylonjs/core/Maths/math.color'
import { group, disc, paint, surface, ball, navy, cream } from './render'
import { ground, WATER_LEVEL } from './terrain'
const player = group(0, -3),
  body = group(0, 0)
body.parent = player
const shadow = disc('679a49', 0, 0.055, -3, 1.48, 0.022, 1)
const suit=paint('Comet flight suit',128,g=>drawArt(g,'runner'))
suit.emissiveColor = new C(0.23, 0.23, 0.23)
suit.diffuseColor = new C(0.89, 0.89, 0.89)
const shell: number[] = [],
  coords: number[] = [],
  faces: number[] = []
const profile = [
  [0.44, 0.02],
  [0.5, 0.36],
  [0.68, 0.59],
  [0.92, 0.69],
  [1.74, 0.69],
  [1.98, 0.6],
  [2.16, 0.39],
  [2.25, 0.02],
]
profile.forEach(([y, r], j) => {
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16 - 0.5) * Math.PI * 2,
      k = j * 17 + i
    shell.push(Math.sin(a) * r, y, Math.cos(a) * r)
    coords.push(i / 16, (y - 0.44) / 1.81)
    if (i < 16 && j < profile.length - 1) faces.push(k, k + 17, k + 1, k + 1, k + 17, k + 18)
  }
})
const suitMesh = surface('Comet', shell, coords, faces, suit)
suitMesh.parent = body
const boots = [-1, 1].map((s) => ball(navy, s * 0.37, 0.18, 0.09, 0.54, 0.36, 0.77, body))
const gloves = [-1, 1].map((s) => ball(cream, s * 0.98, 1, 0.15, 0.42, 0.47, 0.5, body))

body.rotation.y = Math.PI
let phase = 0
export function animateRunner(time: number, distance: number, carrying: boolean, airborne: boolean, landing: number) {
  const p = player.position,
    floor = ground(p.x, p.z)
  shadow.position.set(p.x, Math.max(WATER_LEVEL,floor) + 0.014, p.z)
  // The level disc may intersect the uphill side of a slope.
  shadow.rotation.set(0,0,0)
  if (!airborne) phase += distance * 2.35
  const stride = airborne ? 0.65 : Math.sin(phase) * Math.min(1, distance * 15)
  body.scaling.y = 1 - landing * 0.12
  body.scaling.x = 1 + landing * 0.07
  boots.forEach((a, i) => (a.position.z = stride * (i ? 1 : -1) * 0.23))
  body.position.y = Math.abs(stride) * 0.09
  gloves.forEach((g, i) => {
    g.position.z = 0.17 + stride * (i ? -1 : 1) * 0.34
    g.position.y = carrying ? 2.38 : 1 + 0.055 * Math.sin(time * 4)
  })
}
export { player, body }

export function scaleRunner(scale:number){
  player.scaling.set(scale*.85,scale,scale*.85)
  shadow.scaling.set(1.26*scale,.012,.85*scale)
}
