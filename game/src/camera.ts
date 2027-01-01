import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera'
import { engine, scene } from './render'
import { ground } from './terrain'
import { clearSightline } from './scenery'
import { follow } from './framing'
const cam = new FreeCamera('follow', new V(0, 12, -15), scene)
cam.fov = follow.fov
let tilt = 0
const focus = new V(0, 0, -3)
export function updateCamera(p: V, overview: boolean, dt: number, v: {x:number,z:number}) {
  cam.fov = overview ? .76 : follow.fov
  clearSightline(p, overview, dt)
  const ease = 1 - Math.exp(-7 * dt)
  const lead = 0.065
  focus.y += (ground(p.x, p.z) - focus.y) * (1 - Math.exp(-5 * dt))
  focus.x += (p.x * follow.tracking + v.x * lead - focus.x) * ease
  focus.z += (p.z * follow.tracking + v.z * lead - focus.z) * ease
  if (overview) {
    const height = 46 * Math.max(1, engine.getRenderHeight() / engine.getRenderWidth())
    cam.position.set(0, height, -height * 0.31)
    cam.setTarget(new V(0, 0, 0))
  } else {
    // Rise over foreground ridges on a fixed-radius arc, then ease back down.
    const radius = Math.hypot(follow.height, follow.distance)
    const normal = Math.atan2(follow.height, follow.distance)
    let required = normal
    for (let d = 0.25; d < follow.distance; d += 0.125) {
      const ridge = Math.max(...[-0.16, 0, 0.16].map(dx => ground(p.x + dx, p.z - d)))
      required = Math.max(required, Math.atan2(ridge - p.y - 0.08, d * 0.72))
    }
    const target = Math.min(1.32, required) - normal
    tilt += (target - tilt) * (1 - Math.exp(-(target > tilt ? 18 : 5) * dt))
    cam.position.set(focus.x, focus.y + radius * Math.sin(normal + tilt), focus.z - radius * Math.cos(normal + tilt))
    cam.setTarget(new V(focus.x, follow.targetHeight + focus.y, focus.z + follow.lookAhead))
  }
}

