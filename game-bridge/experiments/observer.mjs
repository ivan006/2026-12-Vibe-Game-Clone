import {mkdir,mkdtemp,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {main,screenshot} from '../01-run-world/client.mjs'
import {report} from './analysis.mjs'

export function plan(args){
 const [interval,...phases]=args
 const stride=Number(interval)
 if(!Number.isInteger(stride)||stride<1||stride>600||!phases.length)throw Error('Usage: node experiments/observer.mjs 5 NONE:10 RIGHT:30 NONE:10')
 const steps=[]
 for(const phase of phases){
  const m=/^([A-Z][A-Z0-9_]*):(\d+)$/.exec(phase.toUpperCase())
  if(!m||+m[2]<1||+m[2]>600)throw Error('Expected BUTTON:1..600')
  for(let left=+m[2];left>0;left-=stride){
   if(steps.length>=240)throw Error('Maximum 240 intervals')
   steps.push([m[1],Math.min(stride,left)])
  }
 }
 return steps
}

export async function capture(args,dir,command=main,screen=screenshot){
 const steps=plan(args)
 const call=(...a)=>command(a)
 const initial=await call('status')
 if(initial.running!==false)throw Error('Pause Redux first. Observation advances game time and leaves it paused.')
 if((await call('regs')).left!==0)throw Error('Another step is pending')
 const session={started:new Date().toISOString(),args,initial,frames:[]}
 let offset=0,first
 async function sample(key){
  const before=await call('regs')
  first??=before.tick
  const bytes=await screen()
  const after=await call('regs')
  if(before.tick!==first+offset||after.tick!==before.tick||after.left||(await call('status')).running!==false)throw Error('Session interrupted or VSync mismatch')
  const file=String(offset).padStart(5,'0')+'.png'
  await writeFile(join(dir,file),bytes,{flag:'wx'})
  session.frames.push({file,key,offset,...after})
  await writeFile(join(dir,'session.json'),JSON.stringify(session,null,2))
 }
 await sample('BASELINE')
 for(const [key,n] of steps){
  await call('press',key,String(n))
  offset+=n
  await sample(key)
 }
 return session
}
async function cli(args){
 if(args[0]==='report'&&args[1])return console.table(await report(args[1]))
 plan(args)
 const root=fileURLToPath(new URL('../sessions/',import.meta.url))
 await mkdir(root,{recursive:true})
 const dir=await mkdtemp(join(root,new Date().toISOString().replace(/[:.]/g,'-')+'-'))
 console.log(dir)
 await capture(args,dir)
 console.table(await report(dir))
}
if(process.argv[1]===fileURLToPath(import.meta.url))cli(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
