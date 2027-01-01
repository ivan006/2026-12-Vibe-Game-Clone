import test from 'node:test'
import assert from 'node:assert/strict'
import {survey} from './survey.mjs'
import {terrainPC} from '../02-interest/terrain.mjs'
const row=(x,z,y=0)=>[terrainPC,x,y,z,...Array(13).fill(0)]
test('survey counts each site once per capture and marks height conflicts',()=>{
 const s=survey([{rows:[row(-512,512),row(-512,512),row(0,0)]},{rows:[row(0,0,1),row(0,512)]}])
 assert.deepEqual(s.captures.map(c=>c.points),[[0,3],[3,1]])
 assert.deepEqual(s.captures.map(c=>c.conflicts),[[],[3]])
 assert.equal(s.width*s.height,4)
})
test('reject empty or misaligned surveys',()=>{
 assert.throws(()=>survey([]),/No samples/)
 assert.throws(()=>survey([{rows:[row(1,0)]}]),/Off-grid/)
})
