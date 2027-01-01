import {selectTerrain} from '../02-interest/terrain.mjs'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

// Compare measurements only. No inferred faces or coordinate adjustments.
export function sample(frame){
  const {rows}=selectTerrain(frame),sites=new Map(),transforms=new Set()
  for(const r of rows){
    const key=[r[1],r[3]].join(',')
    if(sites.has(key)&&sites.get(key)!==r[2])throw Error('Conflicting heights in one capture')
    sites.set(key,r[2])
    transforms.add(r.slice(4,12).join(','))
  }
  if(transforms.size!==1)throw Error('Expected one terrain transform')
  return {sites,transform:[...transforms][0]}
}

// A shared line is a boundary only if each sample remains on its own
// side and has a complete adjacent row along the whole shared span.
function boundary(shared,a,b,spacing){
  const axis=shared[0][0]===shared[1][0]?0:1
  const side=({sites})=>{
    const signs=new Set()
    for(const key of sites.keys()){
      const offset=Number(key.split(',')[axis])-shared[0][axis]
      if(offset) signs.add(Math.sign(offset))
    }
    if(signs.size!==1)return 0
    const [sign]=signs
    for(const point of shared){
      const next=[...point]
      next[axis]+=sign*spacing
      if(!sites.has(next.join(',')))return 0
    }
    return sign
  }
  const first=side(a),second=side(b)
  return first*second===-1?(second>0?'+':'-')+(axis?'Z':'X'):null
}

export function check(a,b,spacing=512){
  const shared=[],levels=new Set()
  let conflicts=0
  for(const [key,h] of a.sites){
    if(!b.sites.has(key))continue
    if(b.sites.get(key)!==h){conflicts++;continue}
    shared.push(key.split(',').map(Number))
    levels.add(h)
  }
  let pattern=shared.length?'scattered':'none'
  if(shared.length===1)pattern='single point'
  if(shared.length>1){
    const xs=new Set(shared.map(p=>p[0])),zs=new Set(shared.map(p=>p[1]))
    const contiguous=set=>[...set].sort((x,y)=>x-y).every((v,i,arr)=>!i||v-arr[i-1]===spacing)
    if(contiguous(xs)&&contiguous(zs)&&xs.size*zs.size===shared.length)
      pattern=xs.size===1||zs.size===1?'line':'rectangle'
  }
  const neighbor=!conflicts&&pattern==='line'?boundary(shared,a,b,spacing):null
  return {neighbor,matching:shared.length,conflicts,levels:levels.size,pattern:conflicts?'conflict':pattern,transformChanged:a.transform!==b.transform}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const root=fileURLToPath(new URL('../03-information/data/',import.meta.url)),samples=[],report=[]
  for(const dir of readdirSync(root).sort()){
    const id=dir.match(/OA-\d+/)?.[0]
    if(!id)continue
    for(const name of ['before','after','terrain']){
      const file=resolve(root,dir,name+'.json')
      if(!existsSync(file))continue
      const frame=JSON.parse(readFileSync(file,'utf8'))
      if(name!=='terrain'&&!frame.points&&!frame.data?.points)continue
      const label=name==='terrain'?id:id+' '+name
      let data
      try{data=sample(frame)}catch(e){console.warn(label,e.message);continue}
      for(const prior of samples){
        const result=check(prior.data,data)
        if(result.matching||result.conflicts) report.push({from:prior.label,to:label,...result})
      }
      samples.push({label,data})
    }
  }
  console.table(report)
  console.log(samples.length+' captures checked. Absent pairs have no shared sites. Neighbor gives the second sample’s direction in raw coordinates. No faces inferred.')
}
