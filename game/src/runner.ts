import { Color3 as C } from '@babylonjs/core/Maths/math.color'
import { group, disc, paint, surface, ball, navy, cream } from './render'
import { ground } from './terrain'
const player = group(0, -3),
  body = group(0, 0)
body.parent = player
const shadow = disc('679a49', 0, 0.055, -3, 1.48, 0.022, 1)
const suit = paint('Comet flight suit', 128, (g) => {
  g.fillStyle = '#ff9822'
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = '#ffd043'
  g.fillRect(0, 0, 128, 32)
  g.fillStyle = '#ffedac'
  g.fillRect(0, 28, 128, 3)
  g.fillStyle = '#d54125'
  g.fillRect(0, 83, 128, 45)
  g.fillStyle = '#183046'
  g.fillRect(0, 92, 128, 9)
  g.fillStyle = '#fff1bd'
  g.fillRect(59, 91, 10, 10)
  g.fillStyle = '#172235'
  g.fillRect(62, 94, 4, 4)
  // All facial features are painted on the same continuous shell.
  for (const side of [-1, 1]) {
    g.save()
    g.translate(64 + side * 7, 52)
    g.rotate(side * 0.18)
    g.fillStyle = '#331d2d'
    g.fillRect(-6, -10, 12, 22)
    g.fillStyle = '#fff8d9'
    g.fillRect(-5, -8, 10, 18)
    g.fillStyle = '#172235'
    g.fillRect(-2 - side * 2, -4, 5, 12)
    g.fillStyle = 'white'
    g.fillRect(-1 - side * 2, -4, 2, 4)
    g.fillStyle = '#331d2d'
    g.fillRect(-7, -13, 14, 5)
    g.restore()
  }
  g.fillStyle = '#3a202a'
  g.fillRect(57, 69, 13, 4)
  g.fillRect(68, 66, 4, 5)
  g.fillStyle = 'white'
  g.fillRect(59, 69, 6, 2)
  for (const x of [0, 128]) {
    g.fillStyle = '#173745'
    g.fillRect(x - 9, 42, 18, 25)
    g.fillStyle = '#68f2db'
    g.fillRect(x - 6, 47, 12, 4)
    g.fillRect(x - 4, 55, 8, 4)
  }
})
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
  shadow.position.set(p.x, floor + 0.064, p.z)
  shadow.rotation.x = Math.atan(ground(p.x, p.z - 0.5) - ground(p.x, p.z + 0.5))
  shadow.rotation.z = Math.atan(ground(p.x + 0.5, p.z) - ground(p.x - 0.5, p.z))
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
  player.scaling.setAll(scale)
  shadow.scaling.set(1.48*scale,.022,scale)
}
