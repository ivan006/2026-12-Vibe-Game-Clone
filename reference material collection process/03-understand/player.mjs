import {clusters,parts} from './entities.mjs'

// Match the same set of local part shapes across equal-duration input trials.
// A marker is a group centroid, not the game's player position variable.
export function responsiveGroups(idle,left,right){
  const signature=g=>g.map(p=>p.signature).sort().join('|')
  const sets=[idle,left,right].map(groups=>groups.map((g,i)=>({
    key:signature(g),group:i+1,parts:g.length,
    centre:[0,1,2].map(axis=>g.reduce((sum,p)=>sum+p.centre[axis],0)/g.length)
  })))
  const hits=[]
  for(const candidate of sets[0]){
    const matching=sets.map(set=>set.filter(g=>g.key===candidate.key))
    if(matching.some(m=>m.length!==1))continue
    const [a,l,r]=matching.map(m=>m[0])
    const dl=l.centre[0]-a.centre[0],dr=r.centre[0]-a.centre[0]
    if(dl<0&&dr>0)hits.push({groups:[a.group,l.group,r.group],parts:a.parts,centre:a.centre,left:dl,right:dr})
  }
  return hits
}
export function compareTrials(idle,left,right){
  return responsiveGroups(...[idle,left,right].map(frame=>clusters(parts(frame))))
}

// Compare only uniquely identified parts seen in both views. Keep the
// original centre as an anchor when a later capture omits some parts.
export function followGroup(seed,groups,minParts=3){
  if(!Number.isInteger(minParts)||minParts<3)throw Error('Need at least three parts')
  const unique=group=>{
    const map=new Map()
    for(const part of group)map.set(part.signature,map.has(part.signature)?null:part)
    return map
  }
  const original=unique(seed)
  const candidates=[]
  for(const [index,group] of groups.entries()){
    const pairs=[]
    for(const [key,part] of unique(group)){
      const old=original.get(key)
      if(old&&part)pairs.push([old,part])
    }
    if(pairs.length<minParts||pairs.length*2<=seed.length)continue
    const delta=[0,1,2].map(axis=>{
      const values=pairs.map(([a,b])=>b.centre[axis]-a.centre[axis]).sort((a,b)=>a-b)
      return (values[Math.floor(values.length/2)]+values[Math.floor((values.length-1)/2)])/2
    })
    const centre=delta.map((v,i)=>v+seed.reduce((sum,p)=>sum+p.centre[i],0)/seed.length)
    candidates.push({group:index+1,matched:pairs.length,delta,centre})
  }
  const full=candidates.filter(c=>c.matched===seed.length&&groups[c.group-1].length===seed.length)
  if(full.length===1)return full[0]
  return candidates.length===1?candidates[0]:null
}

// Projection order can separate adjacent models that share most part shapes.
// Require a complete, connected sequence. Never choose between identical sets.
export function locateSequence(seed,ordered,radius=512){
  if(seed.length<3||new Set(seed.map(p=>p.signature)).size<3)return null
  let hit=null
  for(let i=0;i<=ordered.length-seed.length;i++){
    if(!seed.every((p,j)=>p.signature===ordered[i+j].signature))continue
    const group=ordered.slice(i,i+seed.length)
    if(clusters(group,radius).length!==1)continue
    if(hit)return null
    const centre=[0,1,2].map(k=>group.reduce((n,p)=>n+p.centre[k],0)/group.length)
    hit={centre,first:i,matched:group.length}
  }
  return hit
}
