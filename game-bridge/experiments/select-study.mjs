import {api,main} from '../01-run-world/client.mjs'
import assert from 'node:assert/strict'
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const root=fileURLToPath(new URL('../sessions/',import.meta.url))
await mkdir(root,{recursive:true})
const dir=await mkdtemp(join(root,'select-'))
console.log(dir)
const status=()=>main(['status']), regs=()=>main(['regs'])
assert.equal((await status()).running,false)
const base=await regs()
assert.equal(base.left,0)
assert.equal((await api('lua/gpustats')).enabledByProbe,false)
assert.ok((await api('lua/trial','capture')).ok)
try{
 for(const mode of (process.argv.includes('--cycle')?['cycle']:['idle','tap','repeat','hold'])){
  await api('lua/trial','reset')
  const r=await regs()
  assert.deepEqual(r.gpr,base.gpr);assert.equal(r.pc,base.pc)
  await api('lua/gpustats','enable')
  let armed=false
  try{
   const blocks=mode==='cycle'?10:6, n=60*blocks
   assert.equal((await api('lua/telemetry',String(n))).remaining,n)
   armed=true
   for(let i=0;i<blocks;i++){
    await main(['press',mode==='idle'?'NONE':'SELECT','6'])
    await main(['press',mode==='hold'?'SELECT':'NONE','54'])
   }
   const {rows}=await api('lua/telemetry')
   armed=false
   assert.equal(rows.length,n)
   const data=rows.map(({tick,writes,pixels,byKind},i)=>{
    assert.equal(tick,r.tick+i+1)
    return {t:i+1,writes,pixels,...byKind}
   })
   await writeFile(join(dir,mode+'.json'),JSON.stringify(data))
   console.log(mode,Array.from({length:blocks},(_,i)=>data.slice(i*60+46,i*60+60).filter(a=>a.writes>0).map(a=>a.polygons).join(',')))
  }finally{try{if(armed)await api('lua/telemetry','cancel')}finally{await api('lua/gpustats','disable')}}
 }
}finally{await api('lua/trial','finish')}
const end=await regs()
assert.equal(end.pc,base.pc);assert.deepEqual(end.gpr,base.gpr);assert.equal(end.left,0)
console.log('restored',await status(),await api('lua/gpustats'))
