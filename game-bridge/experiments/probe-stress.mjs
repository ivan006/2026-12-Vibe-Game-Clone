import {api,main} from '../01-run-world/client.mjs'
import {terrainPC} from '../02-scout/terrain.mjs'
import {modelPC} from '../02-scout/entities.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

export async function stress(count=100,command=main,request=api){
 if(!Number.isInteger(count)||count<1||count>1000)throw Error('Expected 1–1000 samples')
 const probe=k=>request('lua/gtecount',k)
 const flow=await command(['status']),initial=await command(['regs']),p=await probe('ping')
 if(flow.running!==false||!flow.debugger||flow.isDynarec||initial.left||p.hooks||p.focused!==false)
   throw Error('Need the paused, idle situation launcher with focused probe support')
 const trial=async k=>{if(!(await request('lua/trial',k)).ok)throw Error('Trial '+k+' failed')}
 const result={requests:0,quiet:0,terrain:0,entities:0,both:0,rows:0}
 await trial('capture')
 try{
  const arm=await probe('arm')
  if(!arm.focused||arm.hooks!==4||arm.sites!==2)throw Error('Expected two sites')
  for(let i=1;i<=count;i++){
   const start=await probe('begin')
   if(!start.active||start.generation!==arm.generation+i||start.checked!==0)throw Error('Stale sample')
   await command(['step','1'])
   const f=await probe('end')
   if(f.active||f.hooks!==4||f.errors||f.generation!==start.generation||f.checked!==f.points.length)throw Error('Invalid sample '+i)
   const sites=new Set()
   for(const row of f.points){
    if(row.length!==17||![terrainPC,modelPC].includes(row[0])||!row.every(Number.isInteger))throw Error('Unexpected projection')
    sites.add(row[0])
   }
   result.requests++
   result.rows+=f.checked
   if(!sites.size)result.quiet++
   if(sites.has(terrainPC))result.terrain++
   if(sites.has(modelPC))result.entities++
   if(sites.size===2)result.both++
  }
 }finally{
  try{
   try{await command(['stop'])}finally{
    if((await probe('release')).hooks!==0)throw Error('Hooks remain')
   }
  }finally{
   await trial('finish')
   const after=await command(['regs'])
   if((await command(['status'])).running!==false||after.left||after.pc!==initial.pc||JSON.stringify(after.gpr)!==JSON.stringify(initial.gpr))throw Error('Restore check failed')
  }
 }
 return result
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await stress(Number(process.argv[2]??100))
 console.log(result,'Restored and paused. Hooks released.')
 if(!result.rows)throw Error('No projection activity')
}

