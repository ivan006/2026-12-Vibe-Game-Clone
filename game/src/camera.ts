import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { FreeCamera } from '@babylonjs/core/Cameras/freeCamera'
import { engine, scene } from './render'
import { footHeight } from './terrain'
import { clearSightline } from './scenery'
import { follow } from './framing'
const cam = new FreeCamera('follow', new V(0, 12, -15), scene)
cam.fov = follow.fov
const focus = new V(0, 0, -3)
export function updateCamera(p: V, overview: boolean, dt: number, v: {x:number,z:number}) {
  cam.fov = overview ? .76 : follow.fov
  clearSightline(p, overview, dt)
  const ease = 1 - Math.exp(-7 * dt)
  const lead = 0.065
  focus.y += (footHeight(p.x, p.z) - focus.y) * (1 - Math.exp(-5 * dt))
  focus.x += (p.x * follow.tracking + v.x * lead - focus.x) * ease
  focus.z += (p.z * follow.tracking + v.z * lead - focus.z) * ease
  if (overview) {
    const height = 46 * Math.max(1, engine.getRenderHeight() / engine.getRenderWidth())
    cam.position.set(0, height, -height * 0.31)
    cam.setTarget(new V(0, 0, 0))
  } else {
    cam.position.set(focus.x, focus.y + follow.height, focus.z - follow.distance)
    cam.setTarget(new V(focus.x, follow.targetHeight + focus.y, focus.z + follow.lookAhead))
  }
}

