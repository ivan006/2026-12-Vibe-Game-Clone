import test from 'node:test'
import assert from 'node:assert/strict'
import {projection} from './projection.mjs'
import {terrain,terrainPC} from './terrain.mjs'
import {motion} from './motion.mjs'
import {diagonals} from './diagonals.mjs'
const row=(x,z,h)=>[terrainPC,x*512,-h,z*512,4096,0,4096,0,4096,0,0,100,0,0,100,100+z*512,0]
const rows=[row(0,0,0),row(1,0,0),row(0,1,0),row(1,1,384)]
test('reject incomplete and contradictory grids',()=>{
  assert.equal(terrain(rows).samples,4)
  assert.equal(terrain(rows.slice(1)).match,false)
  assert.equal(terrain([...rows,row(1,1,0)]).match,false)
  assert.equal(terrain(rows,0).match,false)
})
test('reject bad depth and distinguish transformed samples',()=>{
  const bad=rows[0].slice(); bad[15]++
  const shifted=rows[0].slice(); shifted[9]++
  const r=projection([...rows,rows[0],bad,shifted])
  assert.equal(r.mismatches,1); assert.deepEqual(r.sizes,[4,1])
})
test('a different diagonal is allowed to disprove the hypothesis',()=>{
  const vertices=rows.map(r=>[r[1]/512,r[3]/512,-r[2]])
  const tri=(...ids)=>({changed:true,tag:9,op:0x34,v:ids.map(i=>vertices[i])})
  const run=(...h)=>diagonals({rows,h})
  assert.equal(run(tri(0,1,2),tri(1,2,3)).equalHeight,1)
  assert.equal(run(tri(0,1,3),tri(0,2,3)).equalHeight,0)
  assert.equal(run(tri(0,1,2)).unresolved,1)
})
test('unknown motion stays unclassified',()=>{
  assert.equal(motion([[1,2,3]],[],[]).unclassified,1)
})

import {interpretFrame} from '../01-run-world/runtime.mjs'
test('match a changed packet and ignore stale coordinates',()=>{
  const points=rows.map((r,i)=>[...r.slice(0,16),i+1])
  const after=new Int32Array(14)
  after[0]=12<<24; after[1]=0x3c<<24
  for(let i=0;i<4;i++) after[2+3*i]=i+1
  const before=new Int32Array(14)
  assert.equal(interpretFrame({points},before,after).diagonals.quads,1)
  assert.equal(interpretFrame({points},after,after).diagonals.quads,0)
})
