import { engine, scene } from './src/render'
import { buildLandscape, refreshLandscape } from './src/landscape'
import { buildScenery, refreshScenery } from './src/scenery'
import { follow } from './src/framing'
import { player, scaleRunner } from './src/runner'
import { base, updatePrompt, alignMission } from './src/mission'
import { overview, resumePlay } from './src/controls'
import { simulate, velocity, recoverPosition } from './src/movement'
import { updateCamera } from './src/camera'

buildLandscape()
const blockers = buildScenery()
blockers.push(base.position)
let playable=recoverPosition(blockers)
export function resume(){
  resumePlay()
  playable=recoverPosition(blockers)
  return playable
}
const tick = (dt: number) => simulate(dt, blockers)
let acc = 0
engine.runRenderLoop(() => {
  scaleRunner(follow.scale)
  const dt = Math.min(0.1, engine.getDeltaTime() / 1000)
  if (!document.body.classList.contains('editing')) acc += dt
  while (acc >= 1 / 60) {
    tick(1 / 60)
    acc -= 1 / 60
  }
  updateCamera(player.position, overview || document.body.classList.contains("editing"), dt, velocity)
  if(playable)updatePrompt()
  else document.getElementById('action')!.textContent='No open ground. Paint a wider plain in the editor.'
  scene.render()
})
window.onresize = () => engine.resize()


import { applyWorld, World, index, levels } from './src/world'
import { footHeight, heights, trees } from './src/terrain'
import { refreshLand } from './src/textures'

export function preview(world:World){
  const p=player.position
  const offset=p.y-footHeight(p.x,p.z)
  const changed=world[0].some((v,k)=>heights[index(k)]!==levels[v])
  const previous=JSON.stringify(trees)
  applyWorld(world,true)
  if(changed)refreshLandscape()
  if(changed||previous!==JSON.stringify(trees)){
    refreshScenery()
    blockers.push(base.position)
    p.y=footHeight(p.x,p.z)+offset
    alignMission()
  }
  refreshLand()
  if(!document.body.classList.contains("editing"))resume()
}
