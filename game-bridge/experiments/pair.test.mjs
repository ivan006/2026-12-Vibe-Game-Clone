import test from 'node:test'
import assert from 'node:assert/strict'
import {paired,analyse} from './pair.mjs'
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {PNG} from 'pngjs'
for(const fail of [false,true])test('matched phases and restore, failure='+fail,async()=>{
 const seen=[]
 const p=paired(['2','RIGHT:5','NONE:3'],async(name,args)=>{
  seen.push(args.join(' '))
  if(fail&&name==='input')throw Error('interrupted')
 },async(_,action)=>{seen.push(action);return {ok:true}},async()=>({running:false,left:0}))
 if(fail)await assert.rejects(p,/interrupted/)
 else assert.equal(await p,5)
 assert.deepEqual(seen,['capture','2 NONE:5 NONE:3','reset','2 RIGHT:5 NONE:3','finish'])
})
test('detects onset and rejects mismatched baseline',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'pair-'))
 t.after(()=>rm(dir,{recursive:true,force:true}))
 for(const name of ['idle','input']){
  await mkdir(join(dir,name))
  const frames=[0,2].map(offset=>({offset,key:'NONE',file:offset+'.png',pc:1,gpr:[1]}))
  await writeFile(join(dir,name,'session.json'),JSON.stringify({frames}))
  for(const f of frames){
   const png=new PNG({width:320,height:240})
   png.data.fill(name==='input'&&f.offset?255:0)
   await writeFile(join(dir,name,f.file),PNG.sync.write(png))
  }
 }
 assert.equal((await analyse(dir)).firstVisibleDifference,2)
 await writeFile(join(dir,'idle','0.png'),await readFile(join(dir,'input','2.png')))
 await assert.rejects(analyse(dir),/Different starting/)
})
