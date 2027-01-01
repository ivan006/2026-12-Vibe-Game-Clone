import test from 'node:test'
import assert from 'node:assert/strict'
import {stress} from './probe-stress.mjs'
import {terrainPC} from '../02-scout/terrain.mjs'

function mock(fail){
 const log=[]
 let generation=0
 async function command([key]){
  if(key==='status')return {running:false,debugger:true}
  if(key==='regs')return {pc:1,gpr:[1]}
  log.push(key)
 }
 async function api(path,k){
  log.push(k)
  if(k===fail)throw Error('injected failure')
  if(path==='lua/trial')return {ok:true}
  if(k==='ping')return {hooks:0,focused:false}
  if(k==='arm')return {hooks:4,sites:2,focused:true,generation}
  if(k==='begin')return {active:true,checked:0,generation:++generation}
  if(k==='end'){
   const points=generation%2?[]:[[terrainPC,...Array(16).fill(0)]]
   return {active:false,hooks:4,errors:0,generation,points,checked:points.length}
  }
  if(k==='release')return {hooks:0}
 }
 return {command,api,log}
}
test('one attachment per run and quiet samples stay distinct',async()=>{
 const {command,api,log}=mock()
 const report=await stress(100,command,api)
 assert.equal(report.quiet,50)
 assert.equal(report.terrain,50)
 assert.equal(log.filter(k=>k==='arm').length,1)
 assert.deepEqual(log.slice(-3),['stop','release','finish'])
})
for(const action of ['arm','begin','end','release'])test('restore after '+action+' failure',async()=>{
 const {command,api,log}=mock(action)
 await assert.rejects(stress(2,command,api),/injected/)
 assert.deepEqual(log.slice(-3),['stop','release','finish'])
})

