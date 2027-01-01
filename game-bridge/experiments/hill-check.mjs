import {api,main,screenshot} from '../01-run-world/client.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=new URL('../sessions/oa001/',import.meta.url)
await mkdir(dir,{recursive:true})
assert.equal((await main(['status'])).running,false)
const start=await main(['regs'])
assert.equal(start.left,0)
const baseline=await screenshot()
await writeFile(new URL('start.png',dir),baseline)
assert.ok((await api('lua/trial','capture')).ok)
try{
 for(const key of ['NONE','LEFT','RIGHT']){
  if(key!=='NONE')await api('lua/trial','reset')
  await api('lua/projectioncheck','start')
  await main(['press',key,'24'])
  const stats=await api('lua/projectioncheck')
  console.log(key,stats)
  await writeFile(new URL(key+'.json',dir),JSON.stringify(stats))
  await writeFile(new URL(key+'.png',dir),await screenshot())
 }
}finally{await api('lua/trial','finish')}
const after=await main(['regs'])
assert.equal(after.pc,start.pc);assert.deepEqual(after.gpr,start.gpr)
assert.ok(baseline.equals(await screenshot()));console.log('restored',await main(['status']))
