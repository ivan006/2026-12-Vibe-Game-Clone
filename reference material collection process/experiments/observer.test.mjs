import test from 'node:test'
import assert from 'node:assert/strict'
import { PNG } from 'pngjs'
import { compare,report } from './analysis.mjs'
import { plan,capture } from './observer.mjs'
import { summarize } from '../01-run-world/trace.mjs'
import {mkdir,mkdtemp} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
test('passive register and RAM changes',()=>{
 const row={tick:1,pc:20,bytes:[8],gpr:[0,1],guestFPS:null,writes:null}
 const s=summarize([row,{...row,tick:2,pc:22,bytes:[9],gpr:[0,3]}],[100])
 assert.deepEqual(s.changedRAMOffsets,[100])
 assert.deepEqual(s.changedRegisterIndices,[1])
 assert.equal(s.distinctSampledPCs,2)
 assert.throws(()=>summarize([row,row]))
})
test('timed steps, baseline and report',async()=>{
 const root=fileURLToPath(new URL('../temp/',import.meta.url))
 await mkdir(root,{recursive:true})
 const dir=await mkdtemp(join(root,'redux-test-'))
 let tick=1
 const command=async ([cmd,key,n])=>{
  if(cmd==='status')return {running:false}
  if(cmd==='press')tick+=Number(n)
  return {tick,left:0,gpr:[0,tick]}
 }
 const png=PNG.sync.write(new PNG({width:16,height:16}))
 const session=await capture(['3','DOWN:5','NONE:2'],dir,command,async()=>png)
 assert.deepEqual(session.frames.map(f=>f.offset),[0,3,5,7])
 assert.equal((await report(dir))[1].changed,0)
 assert.throws(()=>plan(['0','DOWN:1']))
})
test('known screen translation',()=>{
 const a=new PNG({width:240,height:160}),b=new PNG({width:240,height:160})
 let seed=11
 for(let y=0;y<160;y++)for(let x=0;x<240;x++){
  seed=(seed*16807)%2147483647
  const i=(240*y+x)*4
  a.data[i+1]=seed%256
  if(x<237&&y>1)b.data[i+4*(3-480) +1]=a.data[i+1]
 }
 const s=compare(a,b)
 assert.deepEqual([s.dx,s.dy],[3,-2])
})

