import test from 'node:test'
import assert from 'node:assert/strict'
import {sample,check} from './sites.mjs'
import {terrainPC} from '../02-interest/terrain.mjs'
const row=(x,z,h=0,t=0)=>[terrainPC,x,h,z,t,...Array(12).fill(0)]
const grid=(...rows)=>sample({rows})
test('distinguish line, gap, rectangle and single point',()=>{
  const a=grid(row(0,0),row(512,0),row(1024,0),row(0,512),row(512,512))
  assert.equal(check(a,grid(row(0,0),row(512,0))).pattern,'line')
  assert.equal(check(a,grid(row(0,0),row(1024,0))).pattern,'scattered')
  assert.equal(check(a,grid(row(0,0),row(512,0),row(0,512),row(512,512))).pattern,'rectangle')
  assert.equal(check(a,grid(row(0,0))).pattern,'single point')
})
test('reject mixed transforms and inconsistent heights',()=>{
  assert.throws(()=>grid(row(0,0),row(512,0,0,1)),/transform/)
  assert.throws(()=>grid(row(0,0),row(0,0,1)),/Conflicting/)
  const result=check(grid(row(0,0)),grid(row(0,0,1,2)))
  assert.equal(result.pattern,'conflict')
  assert.equal(result.transformChanged,true)
})
test('edge requires opposite sides and complete backing rows',()=>{
  const line=[row(0,0),row(0,512),row(0,1024)]
  const left=grid(...line,row(-512,0),row(-512,512),row(-512,1024))
  const right=grid(...line,row(512,0),row(512,512),row(512,1024))
  assert.equal(check(left,right).neighbor,'+X')
  assert.equal(check(right,left).neighbor,'-X')
  assert.equal(check(left,grid(...line,row(512,0),row(512,1024))).neighbor,null)
  assert.equal(check(left,grid(...line,row(-1024,0))).neighbor,null)
  assert.equal(check(left,grid(...line)).neighbor,null)
  assert.equal(check(left,grid(...line,row(512,0),row(512,512),row(512,1024),row(-1024,0))).neighbor,null)
})
test('a conflicting edge or a corner alone cannot confirm adjacency',()=>{
  const a=grid(row(0,0),row(512,0),row(0,-512),row(512,-512))
  const b=grid(row(0,0),row(512,0),row(0,512),row(512,512))
  assert.equal(check(a,b).neighbor,'+Z')
  assert.equal(check(b,a).neighbor,'-Z')
  assert.equal(check(a,grid(row(0,0),row(512,0,1),row(0,512),row(512,512))).neighbor,null)
  assert.equal(check(a,grid(row(0,0))).neighbor,null)
})
