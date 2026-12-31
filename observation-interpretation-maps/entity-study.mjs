import {selectEntityPackets} from '../observation-type-maps/entity-packets.mjs'
import {parts,clusters,matchParts} from './entities.mjs'

// Summarise changed polygon packets. Reject duplicated screen positions.
export function connectivity(data,before,after) {
 const groups=parts(data), lookup=new Map()
 for(const g of groups)for(const {xy:[x,y]} of g.samples){
  const key=(y<<16)|(x&65535)
  lookup.set(key,lookup.has(key)?null:g.id)
 }
 const internal=groups.map(()=>0),cross={},opcodes={}
 let ambiguous=0
 for(const {op,xy:keys} of selectEntityPackets(data,before,after)){
  const n=keys.length
  const ids=[...new Set(keys.map(k=>lookup.get(k)))]
  if(ids.includes(null)||new Set(keys).size!==n){ambiguous++;continue}
  opcodes[op]=(opcodes[op]||0)+1
  if(ids.length===1)internal[ids[0]-1]++
  else {const key=ids.sort((a,b)=>a-b).join('+');cross[key]=(cross[key]||0)+1}
 }
 return {internal,cross,ambiguous,opcodes}
}

export function compareMotion(idle,active){
 const a=parts(idle),b=parts(active),matches=matchParts(a,b)
 return clusters(a).map(group=>group.map(part=>{
   const match=matches[part.id-1]
   if(!match)return {id:part.id,matched:false}
   const target=b[match.id-1]
   return {id:part.id,target:match.id,shift:+match.shift.toFixed(2),delta:target.centre.map((v,i)=>Math.round(v-part.centre[i]))}
 }))
}

// Least-squares yaw and translation between matched pivots, in terrain space.
export function rigidFit(a,b) {
 if(a.length!==b.length||a.length<2) return null
 const mean=v=>[0,1,2].map(i=>v.reduce((s,p)=>s+p[i],0)/v.length)
 const sub=(p,q)=>p.map((v,i)=>v-q[i])
 const u=mean(a),v=mean(b),src=a.map(p=>sub(p,u)),dst=b.map(p=>sub(p,v))
 let dot=0,cross=0
 src.forEach(([x,,z],i)=>{const [X,,Z]=dst[i];dot+=x*X+z*Z;cross+=x*Z-z*X})
 if(Math.hypot(dot,cross)<1e-8)return null
 const angle=Math.atan2(cross,dot),c=Math.cos(angle),s=Math.sin(angle)
 const errors=src.map(([x,y,z],i)=>Math.hypot(...sub([x*c-z*s,y,x*s+z*c],dst[i])))
 return {degrees:angle*180/Math.PI,centreShift:sub(v,u),max:Math.max(...errors),rms:Math.sqrt(errors.reduce((t,n)=>t+n*n,0)/errors.length)}
}
