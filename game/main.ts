import { engine, scene } from './src/render'
import { buildLandscape } from './src/landscape'
import { buildScenery } from './src/scenery'
import { follow } from './src/framing'
import { player, scaleRunner } from './src/runner'
import { base, updatePrompt } from './src/mission'
import { overview } from './src/controls'
import { simulate, velocity } from './src/movement'
import { updateCamera } from './src/camera'

buildLandscape()
const blockers = [...buildScenery(), base.position]
const tick = (dt: number) => simulate(dt, blockers)
let acc = 0
engine.runRenderLoop(() => {
  scaleRunner(follow.scale)
  const dt = Math.min(0.1, engine.getDeltaTime() / 1000)
  acc += dt
  while (acc >= 1 / 60) {
    tick(1 / 60)
    acc -= 1 / 60
  }
  updateCamera(player.position, overview, dt, velocity)
  updatePrompt()
  scene.render()
})
window.onresize = () => engine.resize()

