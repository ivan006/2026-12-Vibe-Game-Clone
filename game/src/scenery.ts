import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder'
import { scene, group, box, disc, navy, red, cream, rnd, paint, surface, shape } from './render'
import { trees, ground } from './terrain'
// Fade trees between the follow camera and the runner.
const occluders: {root: ReturnType<typeof group>, size: number, parts: {visibility:number}[]}[] = []
export function clearSightline(p: V, overview: boolean, dt: number) {
  for (const {root, size, parts} of occluders) {
    const gap = p.z - root.position.z
    const across = Math.abs(p.x - root.position.x)
    const near = Math.min(1, Math.max(0, (gap - 0.25) * 2), Math.max(0, (5.8-gap)),
      Math.max(0, (1.95*size - across) * 1.55))
    const target = overview ? 1 : 1 - 0.92 * near
    const alpha = parts[0].visibility
    const value = Math.abs(alpha-target) < .01 || overview ? target : alpha + (target-alpha)*(1-Math.exp(-18*dt))
    for (const part of parts) part.visibility = value
  }
}
export let refreshScenery:()=>void
export function buildScenery() {
  const blockers: V[] = []
  const bark = paint('bark', 32, (g) => {
    for (let i = 0; i < 32; i++) {
      g.fillStyle = ['#995325', '#a1622d', '#85441f', '#bc7734'][Math.floor(rnd() * 4)]
      g.fillRect(i, 0, 1, 32)
    }
  })
  const foliage = paint('crown', 64, (g) => {
    const fade = g.createLinearGradient(0, 0, 0, 64)
    fade.addColorStop(0, '#8fe82a')
    fade.addColorStop(0.4, '#39bd25')
    fade.addColorStop(0.7, '#198c31')
    fade.addColorStop(1, '#074a2c')
    g.fillStyle = fade
    g.fillRect(0, 0, 64, 64)
    for (let i = -1; i < 9; i++) {
      g.fillStyle = '#6dd925'
      g.beginPath()
      g.ellipse(i * 8, 21, 5, 7, 0, 0, 7)
      g.fill()
    }
  })
  function addTree(x:number,z:number,s:number){
    const trunk = group(x, z)
    trunk.position.y = ground(x, z)
    trunk.scaling.setAll(s)

    const foot = CreateCylinder(
      'root',
      { diameterBottom: 0.94, diameterTop: 0.45, height: 1.65, tessellation: 7 },
      scene,
    )
    foot.material = bark
    foot.position.y = 0.72
    foot.parent = trunk
    const v: number[] = [],
      u: number[] = [],
      f: number[] = []
    ;[
      [1.04, 0.61],
      [1.35, 1.21],
      [2.13, 1.31],
      [2.63, 0.88],
      [2.82, 0.01],
    ].forEach(([y, r], j) => {
      for (let k = 0; k <= 8; k++) {
        const a = (k * Math.PI) / 4,
          n = j * 9 + k
        v.push(Math.sin(a) * r, y, Math.cos(a) * r)
        u.push(k / 8, j / 4)
        if (j < 4 && k < 8) f.push(n, n + 9, n + 1, n + 1, n + 9, n + 10)
      }
    })
    const crown = surface('windcap', v, u, f, foliage)
    crown.parent = trunk
    occluders.push({root:trunk,size:s,parts:[foot,crown]})
    crown.rotation.y = rnd() * 6
  }
  const landmarks:ReturnType<typeof group>[]=[]
  const lookout = group(-6, 6)
  lookout.position.y = ground(-6, 6)
  lookout.scaling.setAll(0.68)
  for (let i = 0; i < 4; i++)
    shape(
      'drum',
      i % 2 ? red : cream,
      0,
      0.36 + i * 0.7,
      0,
      1.55 - i * 0.16,
      0.72,
      1.55 - i * 0.16,
      lookout,
    )
  disc(navy, 0, 2.85, 0, 1.68, 0.18, 1.68, lookout)
  disc('ffe175', 0, 3.3, 0, 1.04, 0.84, 1.04, lookout)
  shape('cone', red, 0, 4, 0, 1.65, 0.72, 1.65, lookout)
  for (const x of [3.95, 6.1]) {
    const flag = group(x, 3.1)
    landmarks.push(flag)
    disc(navy, 0, 0.99, 0, 0.09, 2, 0.09, flag)
    box(red, 0.36, 1.79, 0, 0.75, 0.46, 0.09, flag)
    box(cream, 0.26, 1.79, -0.055, 0.14, 0.46, 0.02, flag)
  }
  for (let j = 0; j < 95; j++) {
    const a = rnd() * 6.28,
      r = 18 + rnd() * 10
    box('81ebe2', r * Math.cos(a), -1.04, r * Math.sin(a), 0.45 + rnd() * 1.3, 0.025, 0.1)
  }
  landmarks.push(lookout)
  refreshScenery=()=>{
    blockers.length=0
    blockers.push(lookout.position)
    for(const {position:p} of landmarks)p.y=ground(p.x,p.z)
    while(occluders.length>trees.length)occluders.pop()!.root.dispose()
    trees.forEach(([x,z,r],i)=>{
      if(!occluders[i])addTree(x,z,r)
      const tree=occluders[i]
      tree.root.position.set(x,ground(x,z),z)
      tree.size=r
      tree.root.scaling.setAll(r)
      blockers.push(tree.root.position)
    })
  }
  refreshScenery()
  return blockers
}
