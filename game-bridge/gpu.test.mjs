import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect,changes} from './gpu.mjs'
test('counts changed words once even if both bytes change',async()=>{
 let tick=0
 const rows=await changes(1,async()=>tick?[4,5,0,0]:[0,0,0,0],async ([cmd])=>{
  if(cmd==='step')tick++
  return {running:false,tick}
 })
 assert.deepEqual(rows,[{tick:1,changedWords:1}])
})
for(const fail of [true,false])test('logger cleanup with step failure '+fail,async()=>{
 const calls=[]
 const req=async(path,body)=>{
  calls.push(body)
  return {remaining:3,rows:[1,2,3].map(tick=>({tick,writes:42}))}
 }
 const result=inspect(3,req,async ([cmd])=>{
  if(cmd==='step'&&fail)throw Error('step failed')
  return {running:false,tick:0}
 })
 if(fail)await assert.rejects(result,/step failed/)
 else assert.equal((await result)[2].writes,42)
 assert.equal(calls.at(-1),'disable')
 assert.equal(calls.includes('cancel'),fail)
})
