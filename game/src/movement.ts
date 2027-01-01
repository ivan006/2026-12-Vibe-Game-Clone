import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { footHeight, passable, canStep, travelFactor, PLAYER_RADIUS, EDGE } from './terrain'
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
  const x=Math.max(-EDGE,Math.min(EDGE,p.x+dx))
  const z=Math.max(-EDGE,Math.min(EDGE,p.z+dz))
  if(canStep(p.x,p.z,x,z)){
    p.x=x
    p.z=z
  }else{
    if(dx && canStep(p.x,p.z,x,p.z))p.x=x
    if(dz && canStep(p.x,p.z,p.x,z))p.z=z
  }
}
function separation(b:V,blockers:V[]){
  // Scenery registers the lighthouse first, followed by tree trunks.
  return PLAYER_RADIUS + (b===base.position ? 0.7 : b===blockers[0] ? 0.53 : 0.39)
}
export function simulate(dt: number, blockers: V[]) {
  if (!pollControls()) return
  if (takeJump() && altitude === 0) vy = 7
  time += dt
  const x = down('D', 'Right') - down('A', 'Left'),
    z = down('W', 'Up') - down('S', 'Down'),
    len = Math.hypot(x, z)
  const top = held ? 3.1 : 4.2
  const speed = len ? top * travelFactor(p.x,p.z,x/len,z/len) / len : 0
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
      r = separation(b,blockers)
    if (d < r && d > 0) {
      traverse(dx * (r / d - 1), dz * (r / d - 1))
    }
  }
  vy -= 19 * dt
  altitude = Math.max(0, altitude + vy * dt)
  landing = Math.max(0, landing - dt * 6)
  if (!altitude && vy < -2) landing = 1
  if (!altitude) vy = 0
  const floor = footHeight(p.x, p.z)
  p.y = floor + altitude
  animateRunner(time, Math.hypot(p.x-lastX,p.z-lastZ), !!held, altitude > 0, landing)
  updateMission(time)
}

// Editing props can leave the player inside a blocker.
export function recoverPosition(blockers: V[]){
  const clear=(x:number,z:number)=>passable(x,z)&&blockers.every(b=>
    Math.hypot(x-b.x,z-b.z)>=separation(b,blockers)-1e-6)
  function exits(x:number,z:number){
    let count=0
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      let step=1
      while(step<=8&&clear(x+dx*step/8,z+dz*step/8))step++
      if(step>8)count++
    }
    return count
  }
  if(clear(p.x,p.z)&&exits(p.x,p.z))return true
  let best=Infinity, bx=0, bz=0
  for(let z=-15.5;z<=15.5;z+=0.5)for(let x=-15.5;x<=15.5;x+=0.5){
    const distance=Math.hypot(x-p.x,z-p.z)
    if(distance>=best||!clear(x,z))continue
    const ways=exits(x,z)
    const score=distance+(ways<2?50:0)
    if(ways&&score<best){best=score;bx=x;bz=z}
  }
  if(!Number.isFinite(best))return false
  velocity.x=velocity.z=altitude=vy=0
  p.set(bx,footHeight(bx,bz),bz)
  return true
}
