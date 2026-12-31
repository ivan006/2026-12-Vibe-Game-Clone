import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { ground, passable } from './terrain'
import { body, player, animateRunner } from './runner'
import { held, base, updateMission } from './mission'
import { down, takeJump, pollControls } from './controls'
const p = player.position
let altitude = 0,
  vy = 0,
  time = 0
export const velocity = { x: 0, z: 0 }
let landing = 0
function traverse(dx: number, dz: number) {
  if (passable(p.x + dx, p.z + dz)) {
    p.x += dx
    p.z += dz
    return
  }
  if (dx && passable(p.x + dx, p.z)) p.x += dx
  if (dz && passable(p.x, p.z + dz)) p.z += dz
}
export function simulate(dt: number, blockers: V[]) {
  if (!pollControls()) return
  if (takeJump() && altitude === 0) vy = 7
  time += dt
  const x = down('D', 'Right') - down('A', 'Left'),
    z = down('W', 'Up') - down('S', 'Down'),
    len = Math.hypot(x, z)
  const top = held ? 4.7 : 6.6
  const speed = len ? top / len : 0
  const response = 1 - Math.exp(-dt * (len ? 18 : 20))
  velocity.x += (x * speed - velocity.x) * response
  velocity.z += (z * speed - velocity.z) * response
  if (Math.hypot(velocity.x, velocity.z) < 0.04) velocity.x = velocity.z = 0
  const lastX = p.x, lastZ = p.z
  traverse(velocity.x * dt, velocity.z * dt)
  if (p.x === lastX) velocity.x = 0
  if (p.z === lastZ) velocity.z = 0
  if (len) {
    const angle = Math.atan2(x, z) - body.rotation.y
    body.rotation.y += Math.atan2(Math.sin(angle), Math.cos(angle)) * 0.24
  }
  for (const b of blockers) {
    const dx = p.x - b.x,
      dz = p.z - b.z,
      d = Math.hypot(dx, dz),
      r = b === base.position ? 1.18 : 1
    if (d < r && d > 0) {
      traverse(dx * (r / d - 1), dz * (r / d - 1))
    }
  }
  vy -= 19 * dt
  altitude = Math.max(0, altitude + vy * dt)
  landing = Math.max(0, landing - dt * 6)
  if (!altitude && vy < -2) landing = 1
  if (!altitude) vy = 0
  const floor = ground(p.x, p.z)
  p.y = floor + altitude
  animateRunner(time, Math.hypot(p.x-lastX,p.z-lastZ), !!held, altitude > 0, landing)
  updateMission(time)
}
