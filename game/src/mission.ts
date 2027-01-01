import { TransformNode as Node } from '@babylonjs/core/Meshes/transformNode'
import { group, disc, navy, cream, gold, ball, box, teal, mat, el } from './render'
import { ground, WATER_LEVEL } from './terrain'
const support=(x:number,z:number)=>Math.max(WATER_LEVEL,ground(x,z))
import { player } from './runner'
const base = group(0, 3)
base.position.y = support(0, 3)
for (const [w, y, c] of [
  [4.5, 0.04, '719d42'],
  [4, 0.13, navy],
  [3.7, 0.22, cream],
  [3.3, 0.26, '427486'],
  [1.55, 0.5, navy],
  [1.3, 0.8, gold],
] as const)
  disc(c, 0, y, 0, w, 0.19, w, base)
const lamps = []
for (let i = 0; i < 3; i++) lamps.push(disc('486576', 0, 1.1 + i * 0.45, 0, 1.05, 0.38, 1.05, base))
disc(navy, 0, 2.35, 0, 1.4, 0.2, 1.4, base)
const light = ball('a6e6ed', 0, 2.77, 0, 0.85, 0.9, 0.85, base)
const beam = disc('ffeba0', 0, 10, 0, 0.5, 14, 0.5, base)
beam.setEnabled(false)
const homes = [
  [-5, 0],
  [5, 0],
  [3, 8],
]
const crates = homes.map(([x, z]) => {
  const a = group(x, z)
  a.position.y = support(x, z)
  box('bc6124', 0, 0.63, 0, 1.16, 1.15, 1.16, a)
  for (const s of [-1, 1]) {
    box(gold, 0, 0.64 + s * 0.48, 0, 1.3, 0.2, 1.3, a)
    for (const t of [-1, 1]) box(gold, s * 0.52, 0.64, t * 0.52, 0.19, 1.08, 0.19, a)
    box(navy, 0, 0.64, s * 0.59, 0.58, 0.58, 0.04, a)
    box(cream, 0, 0.64, s * 0.62, 0.33, 0.33, 0.04, a).rotation.z = 0.785
  }
  box(navy, 0, 1.22, 0, 0.64, 0.04, 0.64, a)
  box(cream, 0, 1.25, 0, 0.36, 0.04, 0.36, a).rotation.y = 0.785
  return a
})
const p = player.position
let held: Node | null = null,
  score = 0
const dist = (a: Node) => Math.hypot(p.x - a.position.x, p.z - a.position.z)
const near = () => crates.find((a) => a.isEnabled() && a !== held && dist(a) < 2)
function interact() {
  if (held) {
    if (dist(base) < 2.8) {
      held.setEnabled(false)
      lamps[score++].material = mat(teal)
      el('count').textContent = score + '/3'
      document.querySelectorAll('i')[score - 1].className = 'on'
      if (score === 3) {
        light.material = mat(gold)
        beam.setEnabled(true)
        el('win').style.display = 'block'
      }
    } else held.position.set(p.x, support(p.x, p.z), p.z)
    held = null
  } else held = near() || null
}
export function updateMission(time: number) {
  if (held) held.position.set(p.x, p.y + 2.5 * player.scaling.y, p.z)
  light.position.y = 2.82 + 0.09 * Math.sin(time * 3)
}
export function updatePrompt() {
  el('action').textContent =
    score === 3
      ? 'All cells delivered'
      : held
        ? dist(base) < 2.8
          ? 'E  ·  Install cell'
          : 'Carry to the tower   /   E  ·  Drop'
        : near()
          ? 'E  ·  Pick up cell'
          : 'Find a gold power cell'
}

export { interact, held, score, base }


export function alignMission(){
  for(const node of [base,...crates]){
    if(node!==held) node.position.y=support(node.position.x,node.position.z)
  }
  if(held)held.position.y=p.y+2.5*player.scaling.y
}
