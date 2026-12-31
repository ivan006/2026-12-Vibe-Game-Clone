import {api,main} from './client.mjs'
import {writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

export async function inspect(n,request=api,command=main){
 if(!Number.isInteger(n)||n<3||n>120)throw Error('Use 3 to 120 VSyncs')
 if((await command(['status'])).running!==false)throw Error('Pause Redux first')
 const route='lua/gpustats'
 if((await request(route)).enabledByProbe)throw Error('Bridge logging already active')
 const before=await command(['regs'])
 if(before.left)throw Error('Controller probe busy')
 let armed=false
 try{
  await request(route,'enable')
  const trace=await request('lua/telemetry',String(n))
  if(trace.remaining!==n)throw Error('Could not arm GPU trace')
  armed=true
  await command(['step',String(n)])
  const {rows}=await request('lua/telemetry')
  if(rows?.length!==n||rows.some((r,i)=>r.tick!==before.tick+i+1))throw Error('Incomplete GPU trace')
  armed=false
  return rows.map(({tick,pixels,writes,guestFPS,byKind})=>({tick,pixels,writes,guestFPS,byKind}))
 }finally{
  try{if(armed)await request('lua/telemetry','cancel')}
  finally{await request(route,'disable')}
 }
}

export async function changes(n,request=api,command=main){
 if(!Number.isInteger(n)||n<1||n>120)throw Error('Use 1 to 120 VSyncs')
 if((await command(['status'])).running!==false)throw Error('Pause Redux first')
 const start=await command(['regs'])
 if(start.left)throw Error('Controller probe busy')
 let prior=await request('gpu/vram/raw')
 const rows=[]
 for(let i=1;i<=n;i++){
  await command(['step','1'])
  const {tick}=await command(['regs'])
  if(tick!==start.tick+i)throw Error('Unexpected tick')
  const next=await request('gpu/vram/raw')
  if(next.length!==prior.length)throw Error('VRAM size changed')
  let changedWords=0
  for(let j=0;j<next.length;j+=2)
   if(next[j]!==prior[j]||next[j+1]!==prior[j+1])changedWords++
  rows.push({tick,changedWords})
  prior=next
 }
 return rows
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 try{
  const vram=process.argv[2]==='--vram'
  const samples=await (vram?changes:inspect)(Number(process.argv[vram?3:2]??12))
  const dir=new URL('./sessions/',import.meta.url)
  await mkdir(dir,{recursive:true})
  const file=new URL('gpu-'+Date.now()+'.json',dir)
  await writeFile(file,JSON.stringify(samples,null,2),{flag:'wx'})
  console.table(samples.slice(0,12).map(({byKind,...row})=>({...row,...byKind})))
  console.log(fileURLToPath(file))
  if(!vram&&!samples.some(s=>Number.isFinite(s.writes)))throw Error('No overdraw statistics returned')
 }catch(e){console.error(e.message);process.exitCode=1}
}
