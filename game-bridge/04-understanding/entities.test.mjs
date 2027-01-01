import test from 'node:test'
import assert from 'node:assert/strict'
import {collect} from '../03-information/collect.mjs'
import {modelPC} from '../02-interest/entities.mjs'
import {terrainPC} from '../02-interest/terrain.mjs'
import {parts,clusters,matchParts} from './entities.mjs'
import {toOBJ} from '../05-observation/observe.mjs'
const row=(pc,t=0)=>[pc,0,0,0,4096,0,4096,0,4096,t,0,1024,0,0,256,1024,t/4]
test('select model rows, remove reference translation and reject bad projection',()=>{
 const data=collect('entities',[{points:[row(terrainPC,12),row(modelPC,32),row(99)]}])
 assert.equal(data.rows.length,1)
 assert.deepEqual(parts(data)[0].centre,[20,0,0])
 assert.match(toOBJ(data),/g C1_P1/)
 data.rows[0][16]++
 assert.throws(()=>parts(data),/mismatch/)
})
test('duplicate signatures cannot establish a match',()=>{
 const a={centre:[0,0,0],signature:'a',id:1},b={...a,id:2,centre:[0,434,0]}
 assert.deepEqual(matchParts([a],[a,b]),[null])
 assert.deepEqual(matchParts([a,b],[b]),[null,null])
 assert.equal(clusters([a,b]).length,1)
 assert.equal(clusters([a,b],400).length,2)
})
