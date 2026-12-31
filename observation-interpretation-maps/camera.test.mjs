import {test} from 'node:test'
import assert from 'node:assert/strict'
import {predict,compare,markerCentres} from './camera.mjs'
import {terrainPC} from '../observation-type-maps/terrain.mjs'
const controls=[4096,0,4096,0,4096,0,0,0,320*65536,120*65536,256]
test('known projection, negative floor and screen limits',()=>{
  assert.deepEqual(predict([32,-33,512],controls),{xy:[336,103],depth:512})
  assert.deepEqual(predict([5000,-5000,256],controls).xy,[1023,-1024])
})
test('scoring detects shifted output without affecting prediction',()=>{
  const site=[32,-33,512],row=[terrainPC,...site,...controls,511,103*65536+339]
  const result=compare([row],[site],640,238)
  assert.deepEqual(result.terrainPoints[0].xy,[336,103])
  assert.equal(result.summary.terrain.max,3)
  assert.equal(result.summary.terrain.depthErrors,1)
  assert.equal(result.summary.terrain.exact,0)
})
test('marker centres reverse the OBJ axes',()=>{
  const lines=[]
  for(const x of [1,3])for(const y of [3,5])for(const z of [-7,-5])lines.push(['v',x,y,z].join(' '))
  assert.deepEqual(markerCentres(lines.join('\n')),[[2,-4,6]])
  assert.throws(()=>markerCentres('v 0 0 0'))
})
