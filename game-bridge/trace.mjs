import {api} from './client.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'

export function summarize(rows,offsets=[]){
 const pc=new Set(),gpr=new Set(),ram=new Set(),fps=new Set()
 let gpuSamples=0
 for(const [i,r] of rows.entries()){
  if(i&&r.tick!==rows[i-1].tick+1)throw Error('Nonconsecutive trace')
  pc.add(r.pc)
  if(r.guestFPS!==null)fps.add(r.guestFPS)
  if(r.writes!==null)gpuSamples++
  if(!i)continue
  r.gpr.forEach((v,j)=>{if(v!==rows[i-1].gpr[j])gpr.add(j)})
  r.bytes.forEach((v,j)=>{if(v!==rows[i-1].bytes[j])ram.add(offsets[j])})
 }
 return {samples:rows.length,distinctSampledPCs:pc.size,changedRegisterIndices:[...gpr],changedRAMOffsets:[...ram],guestFPS:[...fps],gpuWriteSamples:gpuSamples}
}
async function run([duration='120',...args]){
 const n=Number(duration),offsets=args.map(Number)
 if(!Number.isInteger(n)||n<1||n>600||offsets.length>8||offsets.some(v=>!Number.isInteger(v)||v<0||v>=2097152))throw Error('Use trace.mjs 1..600 [up to 8 RAM byte offsets below 0x200000]')
 if(!(await api('execution-flow')).running)throw Error('Redux is paused. Trace requires a running game.')
 const route='lua/telemetry'
 let data=await api(route,[n,...offsets].join(' '))
 const end=Date.now()+45000
 while(data.remaining){
  if(Date.now()>end){await api(route,'cancel');throw Error('Trace timed out')}
  await wait(150)
  data=await api(route)
 }
 if(data.rows?.length!==n)throw Error('Incomplete trace')
 const summary=summarize(data.rows,offsets)
 const dir=new URL('./sessions/',import.meta.url)
 await mkdir(dir,{recursive:true})
 const file=new URL('trace-'+Date.now()+'.json',dir)
 await writeFile(file,JSON.stringify({offsets,summary,rows:data.rows},null,2),{flag:'wx'})
 console.log(summary,fileURLToPath(file))
}
if(process.argv[1]===fileURLToPath(import.meta.url))run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
