import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync,readdirSync,mkdtempSync,copyFileSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {parseArgs,sampleTrial,nextId} from './capture-situation.mjs'

function fixture(t) {
  const root=mkdtempSync(join(tmpdir(),'situation-check-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  return root
}

test('default sends no controller input and restores even after a failed attempt',async()=>{
 const opts=parseArgs([]),calls=[]
 assert.equal(opts.allowNudge,false)
 assert.throws(()=>parseArgs(['--do','MISSING:10']))
 const io={trial:async a=>{calls.push(a);return {ok:true}},cleanup:async()=>calls.push('cleanup'),
   frame:async()=>{throw Error('probe failed')},step:async()=>assert.fail('unexpected input')}
 await assert.rejects(sampleTrial(opts,io),/probe failed/)
 assert.deepEqual(calls,['capture','cleanup','finish'])
})
test('an unsuccessful optional movement does not relabel the earlier frame',async()=>{
 let tick=0
 const result=await sampleTrial(parseArgs(['--vsyncs','1','--allow-nudge']),{
   trial:async()=>({ok:true}),cleanup:async()=>{},step:async()=>11,
   frame:async()=>({tick:++tick,grid:{match:true},terrainData:{rows:[1]},projStats:{mismatches:0}})})
 assert.equal(result.best.tick,1)
 assert.equal(result.best.inputs.length,0)
 assert.equal(result.executed[0].key,'RIGHT')
})
test('reserve IDs in local data even without a final situation',t=>{
 const root=fixture(t),dir=join(root,'02-scout/raw-data','date_OA-041_example')
 mkdirSync(dir,{recursive:true})
 writeFileSync(join(dir,'meta.json'),JSON.stringify({scId:'SC-036'}))
 assert.equal(nextId(root,'OA'),'OA-042')
 assert.equal(nextId(root,'SC'),'SC-037')
 assert.throws(()=>nextId(root,'SC','SC-036'))
})
for(const focused of [true,false])test('paired situation and screenshot timing, focused='+focused,t=>{
 const root=fixture(t),base=fileURLToPath(new URL('../',import.meta.url))
 for(const dir of ['launchers','01-run-world','02-scout','03-understand','04-situation']){
   mkdirSync(join(root,dir))
   for(const file of readdirSync(join(base,dir)).filter(f=>f.endsWith('.mjs')))
     copyFileSync(join(base,dir,file),join(root,dir,file))
 }
 const mock=join(root,'mock.mjs')
 writeFileSync(mock,`
 let tick=0,ram=0,restored=false
 const row=(pc,x,y)=>[pc,x,y,0,4096,0,4096,0,4096,0,0,1024,0,0,256,1024,((y/4)<<16)|(x/4)]
 const points=[[0,0],[512,0],[0,512],[512,512]].map(([x,z])=>{const r=row(0x800af6d8,x,0);r[3]=z;r[15]+=z;r[16]=x+z*100;return r})
 for(const [x,y] of [[32,0],[64,0],[32,32],[64,32]])points.push(row(0x800b0360,x,y))
 globalThis.fetch=async(url,{body}={})=>{
 const path=url.split('/api/v1/')[1]
 if(path==='execution-flow')return Response.json({running:false,debugger:true,isDynarec:false})
 if(path==='lua/probe'){
 if(body?.startsWith('NONE '))tick+=Number(body.split(' ')[1])
 return Response.json({tick,pc:42,left:0,gpr:Array(34).fill(0)})}
 if(path==='lua/gtecount' && ${focused}){
   if(body==='ping'||body==='release')return Response.json({hooks:0,focused:false})
   if(!['arm','begin','end'].includes(body))throw Error(body)
   return Response.json({hooks:4,focused:true,generation:1,points,errors:0,active:body==='begin'})
 }
 if(path==='lua/gtecount')return Response.json({hooks:body==='start'?2:0,points,errors:0})
 if(path==='lua/trial'){restored=body==='finish';return Response.json({ok:true})}
 if(path==='cpu/ram/raw'){
 const words=new Int32Array(524288)
 if(ram++){words[0]=12<<24;words[1]=60<<24;for(let i=0;i<4;i++)words[2+3*i]=points[i][16]
 words[16]=12<<24;words[17]=60<<24
 for(let i=0;i<4;i++){words[18+3*i]=points[i+4][16];words[19+3*i]=((i+2)<<16)+10+i}}
 return new Response(words.buffer)}
 if(path==='screen/still')return new Response(Buffer.from('89504e470d0a1a0a','hex'))
 throw Error(path)}
 process.on('beforeExit',()=>{if(!restored)process.exitCode=1})
 `)
 execFileSync(process.execPath,['--import',pathToFileURL(mock).href,join(root,'launchers','capture-situation.mjs'),'Trial','--screen-delay','3'],{cwd:root})
 const files=readdirSync(join(root,'04-situation/situations'))
 assert.equal(files.length,2)
 assert.equal(files[0].slice(0,-4),files[1].slice(0,-4))
 const dir=join(root,'02-scout/raw-data'),meta=JSON.parse(readFileSync(join(dir,readdirSync(dir)[0],'meta.json')))
 assert.equal(meta.screenTick-meta.tick,3)
 assert.equal(meta.diagonals.planarQuads,1)
 assert.deepEqual(meta.inputs,[])
 const obs=join(root,'03-understand/observations')
 const get=ext=>readFileSync(join(obs,readdirSync(obs).find(n=>n.endsWith('_Entity-surfaces.'+ext))),'utf8')
 const combined=readFileSync(join(root,'04-situation/situations',files.find(n=>n.endsWith('.obj'))),'utf8')
 assert.deepEqual(meta.observationIds,{terrain:'OA-001',entities:'OA-002',entitySurfaces:'OA-003'})
 assert.deepEqual([...combined.matchAll(/^o .*_(OA-\d+)_/gm)].map(m=>m[1]),Object.values(meta.observationIds))
 assert.equal(nextId(root,'OA'),'OA-004')
 assert.equal(combined.match(/^vt /gm)?.length,4)
 assert.equal(combined.match(/^f .*\/.*$/gm)?.length,2)
 const report=JSON.parse(get('json'))
 assert.equal(report.faces,2)
 assert.deepEqual(report.packets[0].uv,[10,11,12,13])
 assert.equal(report.packets[0].page,3)
 assert.equal(report.packets[0].clut,2)
 assert.match(get('obj'),/f 1\/1 2\/2 3\/3\nf 3\/3 2\/2 4\/4/)
})
