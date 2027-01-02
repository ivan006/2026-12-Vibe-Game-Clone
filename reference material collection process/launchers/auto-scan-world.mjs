// Steer to a 4 x 4 grid inside the recorded map corners, capturing after each
// move, then compile. Position = the ground point at the middle of the camera view.
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {api,main as command} from '../01-run-world/client.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const raw=resolve(root,'02-scout/raw-data')
const situations=resolve(root,'04-situation/situations')
const run=(script,...args)=>execFileSync(process.execPath,[resolve(root,script),...args],{cwd:root,stdio:'inherit'})

// GTE control words: 3x3 rotation (scaled by 4096) then translation.
export function lookPoint(row){
  const c=row.slice(4,15)
  const [a,b,d,e,f,g,h,i,j]=c.slice(0,5).flatMap(w=>[w<<16>>16,w>>16]).slice(0,9).map(v=>v/4096)
  const adj=[f*j-g*i,d*i-b*j,b*g-d*f,g*h-e*j,a*j-d*h,d*e-a*g,e*i-f*h,b*h-a*i,a*f-b*e]
  const det=a*adj[0]+b*adj[3]+d*adj[6]
  if(Math.abs(det)<1e-6) throw Error('Invalid camera transform')
  const mul=p=>[0,1,2].map(r=>(adj[3*r]*p[0]+adj[3*r+1]*p[1]+adj[3*r+2]*p[2])/det)
  const camera=mul(c.slice(5,8).map(v=>-v)),ahead=mul([0,0,1])
  const t=-camera[1]/ahead[1]
  return [camera[0]+t*ahead[0],camera[2]+t*ahead[2]]
}

// Targets sit one eighth in from each edge, visited in a zigzag.
export function targets(corners,size=4){
  const axis=k=>{
    const ends=corners.map(c=>c.middle[k]<0?c[k?'z':'x'][0]:c[k?'z':'x'][1])
    const low=Math.min(...ends),step=(Math.max(...ends)-low)/size
    return Array.from({length:size},(_,i)=>low+step*(i+0.5))
  }
  const xs=axis(0),zs=axis(1),out=[]
  zs.forEach((z,row)=>(row%2?[...xs].reverse():xs).forEach(x=>out.push([x,z])))
  return out
}

// read() captures and returns [x,z]. press(key,ticks) moves the player.
export async function walk(goals,{read,press,log=()=>{}},reach=1500){
  const move={RIGHT:[60,0],LEFT:[-60,0],UP:[0,60],DOWN:[0,-60]}
  let here=await read(),reached=0
  for(const [n,goal] of goals.entries()){
    const blocked=new Set()
    let tries=0
    const far=()=>Math.hypot(goal[0]-here[0],goal[1]-here[1])
    while(far()>reach && tries++<10){
      const gap=[goal[0]-here[0],goal[1]-here[1]]
      const gain=key=>(gap[0]*move[key][0]+gap[1]*move[key][1])/Math.hypot(...move[key])
      let key=Object.keys(move).filter(k=>!blocked.has(k)).sort((a,b)=>gain(b)-gain(a))[0]
      if(!key) break
      // No open key leads closer: sidestep to get round the obstacle.
      const detour=gain(key)<=reach/4
      const speed=Math.hypot(...move[key])
      const ticks=Math.round(Math.max(10,Math.min(150,(detour?3000:gain(key))/speed)))
      await press(key,ticks)
      const next=await read()
      const moved=[next[0]-here[0],next[1]-here[1]],length=Math.hypot(...moved)
      here=next
      if(length<speed*ticks*0.3) blocked.add(key)
      else{
        // Learn what this key really does, in case the camera has turned.
        if(ticks>=30) move[key]=moved.map(v=>v/ticks)
        if(!detour) blocked.clear()
      }
    }
    if(far()<=reach) reached++
    log('Target '+(n+1)+' of '+goals.length+(far()<=reach?' reached':' not reached, '+Math.round(far())+' short'))
  }
  return reached
}

async function main(){
  const file=resolve(root,'05-worldview/map-corners.json')
  if(!existsSync(file)) throw Error('Run Record-Map-Corners.cmd first')
  const goals=targets(JSON.parse(readFileSync(file,'utf8')))
  if(process.argv.includes('--dry-run')) return console.log(goals.map(g=>g.join()).join(' | '))
  run('launchers/redux.mjs','pause')
  // Clear anything left over from an interrupted run.
  await command(['stop'])
  await api('lua/gtecount','release')
  await api('lua/trial','finish').catch(()=>{})
  const start=readdirSync(situations).filter(f=>f.endsWith('.obj')).length
  let shots=0
  const read=async()=>{
    const before=new Set(readdirSync(raw))
    run('launchers/capture-situation.mjs','Scan-'+String(++shots).padStart(2,'0'))
    const made=readdirSync(raw).find(f=>!before.has(f))
    return lookPoint(JSON.parse(readFileSync(resolve(raw,made,'terrain.json'),'utf8')).rows[0])
  }
  try{
    const reached=await walk(goals,{read,press:(key,ticks)=>command(['press',key,String(ticks)]),log:console.log})
    console.log(reached+' of '+goals.length+' targets reached')
  }finally{
    const made=readdirSync(situations).filter(f=>f.endsWith('.obj')).length-start
    if(made) run('05-worldview/compile.mjs',String(made))
  }
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
  main().catch(e=>{console.error(e.message);process.exit(1)})
