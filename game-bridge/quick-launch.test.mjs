import test from 'node:test'
import assert from 'node:assert/strict'
import {restoreSlotOne} from './quick-launch.mjs'

for (const failure of ['none','before','after']) {
 test('Quick Launch pause failure: '+failure,async()=>{
   let running=true,loads=0,elapsed=0
   async function request(path,body){
     if(path==='lua/probe')return {tick:1}
     if(path==='state/usage')return {slots:[false,true]}
     if(path==='execution-flow?function=resume'){assert.equal(loads,1);running=true;return}
     if(path==='execution-flow?function=pause'){
       if(loads)assert.equal(elapsed,1000)
       assert.equal(body,'')
       running=failure===(loads?'after':'before')
       return
     }
     if(path==='execution-flow')return {running}
     assert.equal(path,'state/load?slot=1')
     assert.equal(running,false)
     loads++
     running=false
     return 'State slot index 1 load successful.'
   }
   const run=restoreSlotOne(request,async ms=>{if(ms===1000){assert.equal(running,true);elapsed+=ms}})
   if(failure==='none'){await run;assert.equal(running,false)}
   else await assert.rejects(run,/did not confirm pause/)
   assert.equal(loads,failure==='before'?0:1)
 })
}
