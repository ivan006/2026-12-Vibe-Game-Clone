import {predict} from './camera.mjs'
const matrix=c=>c.slice(0,5).flatMap(w=>[w<<16>>16,w>>16]).slice(0,9).map(v=>v/4096)
const mul=(m,p)=>[0,1,2].map(i=>p.reduce((s,n,k)=>s+n*m[3*i+k],0))
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))

// Undo the terrain transform with the inverse of the measured 3x3 matrix.
function inverse([a,b,c,d,e,f,g,h,i]) {
  const adj=[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d]
  const det=a*adj[0]+b*adj[3]+c*adj[6]
  if(Math.abs(det)<1e-6) throw Error('Invalid reference transform')
  return adj.map(x=>x/det)
}
export function parts(data) {
  const inv=inverse(matrix(data.reference)), groups=new Map()
  for(const r of data.rows) {
    if(r[0]!==data.pc) throw Error('Mixed input sites')
    const local=r.slice(1,4),ctrl=r.slice(4,15),key=ctrl.slice(0,8).join()
    const {xy,depth}=predict(local,ctrl)
    if(depth!==r[15]||xy[0] !== (r[16]<<16>>16)||xy[1] !== (r[16]>>16)) throw Error('Projection mismatch')
    const centre=mul(inv,ctrl.slice(5,8).map((x,i)=>x-data.reference[i+5]))
    if(!groups.has(key))groups.set(key,{centre,points:new Map()})
    const point=mul(inv,mul(matrix(ctrl),local)).map((x,i)=>x+centre[i])
    groups.get(key).points.set(local.join(),{point,xy})
  }
  return [...groups.values()].map(({centre,points},i)=>({id:i+1,centre,signature:[...points.keys()].sort().join(';'),samples:[...points.values()]}))
}

// Nearby pivots are a hypothesis, never an object ID.
export function clusters(parts,radius=512) {
  const unvisited=new Set(parts),out=[]
  for(const first of unvisited){
    const group=[first];unvisited.delete(first)
    for(const part of group)for(const other of unvisited)if(distance(part.centre,other.centre)<=radius){
      group.push(other);unvisited.delete(other)
    }
    out.push(group)
  }
  return out
}
export function matchParts(before,after){
  return before.map(a=>{
    const candidates=after.filter(b=>b.signature===a.signature)
    if(candidates.length!==1||before.filter(b=>b.signature===a.signature).length!==1)return null
    const b=candidates[0]
    return {id:b.id,shift:distance(a.centre,b.centre)}
  })
}
export function entityMarkers(data) {
  const palette=['ffcd66','50dec8','91baff','ff8a80','dbabff','8be579']
  const groups=new Map(),all=parts(data),sets=clusters(all)
  sets.forEach((set,i)=>set.forEach(part=>{
    const name='C'+(i+1)+'_P'+part.id
    groups.set(name,{name,color:palette[i%palette.length],points:part.samples.map(s=>s.point.map(n=>+n.toFixed(3)))})
  }))
  return {groups,half:32,stats:{parts:all.length,candidates:sets.length,radius:512}}
}
