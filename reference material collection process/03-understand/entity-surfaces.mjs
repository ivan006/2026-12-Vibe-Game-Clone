import {parts,clusters} from './entities.mjs'

// Match only distinct projected corners with one local vertex and one shared part.
export function entitySurfaces(data){
 const byScreen=new Map(),names=new Map(),all=parts(data)
 clusters(all).forEach((set,i)=>set.forEach(p=>names.set(p,'C'+(i+1)+'_P'+p.id)))
 for(const part of all)for(const sample of part.samples){
  const [x,y]=sample.xy,key=(y<<16)|(x&65535)
  if(!byScreen.has(key))byScreen.set(key,[])
  byScreen.get(key).push({part,sample})
 }
 const out=['# Observed entity surfaces X,-Y,-Z. UVs relative to a 256x256 page.','s off']
 const records=[],ids=new Map(),uvIds=new Map()
 let faces=0
 for(const [index,p] of (data.packets??[]).entries()){
  const rec={index,...p}
  records.push(rec)
  const n=p.op&8?4:3
  if(p.xy.length!==n||((p.op&4)&&p.uv?.length!==n)){rec.status='invalid';continue}
  if(new Set(p.xy).size!==n){rec.status='repeated';continue}
  const corners=p.xy.map(k=>byScreen.get(k|0)??[])
  rec.candidates=corners.map(c=>[...new Set(c.map(v=>names.get(v.part)))])
  if(corners.some(c=>c.length!==1)){rec.status='ambiguous';continue}
  const vertices=corners.map(c=>c[0])
  if(vertices.some(v=>v.part!==vertices[0].part)){rec.status='mixed-parts';continue}
  rec.part=names.get(vertices[0].part)
  rec.status=p.uv?'textured':'untextured'
  out.push('g '+rec.part,'# packet '+index+(p.uv?' page '+p.page+' clut '+p.clut:' untextured'))
  rec.vertices=vertices.map(({sample},i)=>{
   if(!ids.has(sample)){
    ids.set(sample,ids.size+1)
    const [x,y,z]=sample.point
    out.push('v '+[x,-y,-z].join(' '))
   }
   const id=ids.get(sample)
   if(!p.uv)return String(id)
   const uv=p.uv[i]
   if(!uvIds.has(uv)){
    uvIds.set(uv,uvIds.size+1)
    out.push('vt '+((uv&255)+.5)/256+' '+(1-((uv>>>8)+.5)/256))
   }
   return id+'/'+uvIds.get(uv)
  })
  // GPU quads are triangle strips, with a shared edge between corners 1 and 2.
  for(const tri of n===4?[[0,1,2],[2,1,3]]:[[0,1,2]]){
   out.push('f '+tri.map(i=>rec.vertices[i]).join(' '));faces++
  }
 }
 return {obj:out.join('\n')+'\n',report:{faces,packets:records}}
}
