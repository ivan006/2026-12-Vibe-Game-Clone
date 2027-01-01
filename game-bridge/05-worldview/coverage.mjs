import {readdirSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {surface} from './terrain.mjs'

// Only aggregate measurements leave this check. A matching face is evidence,
// not proof that two captures use the same world origin.
export function compare(a,b){
  let shared=0, conflicts=0, faces=0, newSites=0
  for(const [key,h] of b.sites){
    if(!a.sites.has(key)) newSites++
    else if(a.sites.get(key)===h) shared++
    else conflicts++
  }
  for(const key of b.faces.keys()) if(a.faces.has(key))faces++
  const status=conflicts?'conflict':!faces?'unverified':!newSites?'no new sites':'extends coverage'
  return {status,shared,conflicts,faces,newSites}
}

export function gap(a,b){
  const points=s=>Array.from(s.sites.keys(),k=>k.split(',').map(Number))
  const left=points(a),right=points(b)
  let min=Infinity
  for(const [x,z] of left)for(const [u,v] of right)min=Math.min(min,(x-u)**2+(z-v)**2)
  return Math.sqrt(min)
}

export function audit(files){
  const sources=new Map(),rows=[]
  for(const {id,obj} of files){
    const names=[...obj.matchAll(/^o (\S*Terrain-surface)\s*$/gmi)].map(m=>m[1])
    if(names.length!==1){rows.push({id,status:names.length?'ambiguous':'no surface'});continue}
    const name=names[0]
    let data
    try{data=surface(obj,name)}catch(e){rows.push({id,status:e.message});continue}
    const previous=sources.get(name)
    if(previous){
      const check=compare(previous.data,data)
      rows.push({id,with:previous.id,status:check.faces===data.faces.size&&check.faces===previous.data.faces.size?'reused source':'source changed'})
      continue
    }
    const matches=Array.from(sources.values(),other=>({with:other.id,...compare(other.data,data)}))
    const best=matches.filter(m=>!m.conflicts&&m.faces).sort((a,b)=>b.faces-a.faces)[0]
    const fallback=matches.sort((a,b)=>(b.shared+b.conflicts)-(a.shared+a.conflicts))[0]
    const result=best??fallback
    let summary=result??{status:'first sample'}
    if(result&&!result.shared&&!result.conflicts){
      const closest=Array.from(sources.values(),s=>({nearest:s.id,gap:gap(s.data,data)})).sort((a,b)=>a.gap-b.gap)[0]
      summary={status:'no common sites',...closest}
    }
    rows.push({id,sites:data.sites.size,...summary})
    sources.set(name,{id,data})
  }
  return rows
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=new URL('../04-situation/situations/',import.meta.url)
  const files=readdirSync(dir).filter(f=>f.endsWith('.obj')).sort().map(f=>({
    id:f.replace(/^.*?(SC-\d+)/,'$1').slice(0,-4),obj:readFileSync(new URL(f,dir),'utf8')
  }))
  console.table(audit(files))
  console.log('Each comparison uses one earlier source. New sites are relative to that source only.')
}
