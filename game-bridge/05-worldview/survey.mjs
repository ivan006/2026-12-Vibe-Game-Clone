import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sample} from './sites.mjs'

export function survey(frames){
  const seen=new Map(), xs=[],zs=[]
  const captures=frames.map(frame=>{
    const points=[],conflicts=[]
    for(const [key,h] of sample(frame).sites){
      const [x,z]=key.split(',').map(n=>Number(n)/512)
      if(!Number.isInteger(x)||!Number.isInteger(z))throw Error('Off-grid measurement')
      xs.push(x);zs.push(z);points.push([x,z])
      if(seen.has(key)&&seen.get(key)!==h)conflicts.push([x,z])
      else seen.set(key,h)
    }
    const player=frame.player??null
    if(player!==null&&(!Array.isArray(player)||player.length!==3||!player.every(Number.isFinite)))throw Error('Invalid player estimate')
    return {points,conflicts,tick:frame.tick,step:frame.step,player}
  })
  if(!seen.size)throw Error('No samples')
  const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs)
  const width=maxX-minX+1,height=maxZ-minZ+1
  const index=([x,z])=>(maxZ-z)*width+x-minX
  return {minX,maxZ,width,height,captures:captures.map(c=>({...c,player:c.player?[c.player[0]/512-minX+0.5,maxZ-c.player[2]/512+0.5]:null,points:c.points.map(index),conflicts:c.conflicts.map(index)}))}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const id=process.argv[2]??'2027-01-01_Scout-01'
  if(!/^[a-zA-Z0-9_-]+$/.test(id))throw Error('Expected a session folder name')
  const dir=new URL('../02-scout/raw-data/'+id+'/',import.meta.url)
  const files=readdirSync(dir).filter(f=>/^\d+\.json$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b))
  const data=survey(files.map(f=>JSON.parse(readFileSync(new URL(f,dir),'utf8'))))
  const output=new URL('./worldviews/',import.meta.url)
  mkdirSync(output,{recursive:true})
  const file=new URL(id+'-coverage.html',output)
  const html=readFileSync(new URL('survey.html',import.meta.url),'utf8')
  writeFileSync(file,html.replace('__DATA__',()=>JSON.stringify({...data,id}).replaceAll('<','\\u003c')))
  console.log(fileURLToPath(file))
}