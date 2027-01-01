import {fileURLToPath} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import {setTimeout as wait} from 'node:timers/promises'
const port=Number(process.env.REDUX_PORT || 8080)
if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid REDUX_PORT')
export async function api(path,body){
 const r=await fetch('http://127.0.0.1:'+port+'/api/v1/'+path,{
  redirect:'error',signal:AbortSignal.timeout(3000),method:body===undefined?'GET':'POST',body})
 if(!r.ok) throw Error(path+' HTTP '+r.status+(r.status===404?' — load probe.lua in Redux':''))
 if(path==='gpu/vram/raw'){
  const bytes=Buffer.from(await r.arrayBuffer())
  if(![1048576,2097152].includes(bytes.length))throw Error('Unexpected VRAM size')
  return bytes
 }
 if(path==='screen/still'){
  const png=Buffer.from(await r.arrayBuffer())
  if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a') throw Error('Expected PNG')
  return png




 }
 if(path.includes('?')) return r.text()
 const data=await r.json()
 if(data.error) throw Error(data.error)
 return data
}
const flow=()=>api('execution-flow')
async function probe(body){
 const p=await api('lua/probe',body)
 if(![p.tick,p.left,p.pc].every(Number.isInteger)||p.gpr?.length!==34) throw Error('Unexpected probe response')
 return p
}
export async function main([cmd='status',arg,count]){
 if(cmd==='status') return flow()
 if(cmd==='caps') return api('lua/probecaps')
 if(cmd==='screen'){
  const dir=new URL('../sessions/',import.meta.url)
  await mkdir(dir,{recursive:true})
  const file=fileURLToPath(new URL('screen-'+Date.now()+'.png',dir))
  await writeFile(file,await api('screen/still'),{flag:'wx'})
  return file
 }
 if(cmd==='regs') return probe()
 if(cmd==='stop') return probe('stop')
 if(['pause','resume'].includes(cmd)){
  await api('execution-flow?function='+cmd,'')
  return flow()
 }
 const key=cmd==='press'?arg?.toUpperCase():'NONE'
 const n=Number((cmd==='press'?count:arg)??1)
 if(!['press','step'].includes(cmd)||!key||!/^[A-Z0-9_]+$/.test(key)||!Number.isInteger(n)||n<1||n>600)
  throw Error('Use caps | status | pause | resume | regs | step N | press DOWN N | stop | screen')
 if((await flow()).running!==false) throw Error('Pause first')
 const before=await probe()
 if(before.left) throw Error('Pending step. Use stop first')
 const deadline=Date.now()+30000
 try{
  let p=await probe(key+' '+n)
  while(p.left){
   if(Date.now()>deadline) throw Error('VSync timeout')
   await wait(15)
   p=await probe()
  }
  if((await flow()).running!==false||p.tick-before.tick!==n) throw Error('Unexpected VSync count or pause state')
  return {vsyncs:n,beforePC:before.pc,afterPC:p.pc,tick:p.tick}
 }catch(e){
  await probe('stop').catch(()=>console.error('Cleanup unconfirmed. Check Redux and reload probe.lua.'))
  throw e
 }
}

export const screenshot=()=>api('screen/still')


