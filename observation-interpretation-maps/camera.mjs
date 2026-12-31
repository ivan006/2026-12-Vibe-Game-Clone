import {quotient} from '../game-bridge/gte-divide.mjs'
import {terrainPC} from '../observation-type-maps/terrain.mjs'

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
// Inputs only. The output depth and screen registers are withheld until scoring.
export function predict(vertex,controls) {
  if(vertex.length!==3||controls.length!==11||![...vertex,...controls].every(Number.isInteger)) throw Error('Invalid projection inputs')
  const matrix=controls.slice(0,5).flatMap(w=>[w<<16>>16,w>>16])
  const xyz=controls.slice(5,8).map((t,j)=>t+Math.floor(vertex.reduce((s,n,k)=>s+n*matrix[3*j+k],0)/4096))
  const depth=clamp(xyz[2],0,65535)
  const factor=quotient(controls[10]&65535,depth)
  const xy=xyz.slice(0,2).map((x,k)=>clamp(Math.floor((controls[8+k]+clamp(x,-32768,32767)*factor)/65536),-1024,1023))
  return {xy,depth}
}

// OA-006 is a marker OBJ with eight consecutive corners per site, axes X,-Y,-Z.
export function markerCentres(obj) {
  const vertices=obj.split(/\r?\n/).filter(s=>s.startsWith('v ')).map(s=>s.split(/\s+/).slice(1,4).map(Number))
  if(!vertices.length||vertices.length%8) throw Error('Expected complete marker cubes')
  const centres=[]
  for(let i=0;i<vertices.length;i+=8) {
    const cube=vertices.slice(i,i+8)
    if(new Set(cube.map(String)).size!==8||[0,1,2].some(j=>new Set(cube.map(p=>p[j])).size!==2)) throw Error('Malformed marker')
    centres.push([0,1,2].map(j=>(j?-1:1)*cube.reduce((s,p)=>s+p[j],0)/8))
  }
  return centres
}

export function compare(rows,sites,width,height) {
  const terrain=rows.filter(r=>r[0]===terrainPC)
  if(new Set(terrain.map(r=>r.slice(4,15).join())).size!==1) throw Error('Expected one terrain transform')
  const controls=terrain[0].slice(4,15)
  const recorded=new Map(terrain.map(r=>[r.slice(1,4).join(),r]))
  const inFrame=([x,y])=>x>=0&&x<width&&y>=0&&y<height
  function score(p,r) {
    const actual=[r[16]<<16>>16,r[16]>>16]
    return {xy:p.xy,actual,error:Math.hypot(p.xy[0]-actual[0],p.xy[1]-actual[1]),depthOK:p.depth===r[15],inside:inFrame(actual)}
  }
  const predictions=sites.map(v=>[v,predict(v,controls)])
  const terrainPoints=predictions.filter(([v])=>recorded.has(v.join())).map(([v,p])=>score(p,recorded.get(v.join())))
  const all=rows.map(r=>score(predict(r.slice(1,4),r.slice(4,15)),r))
  function stats(points){
    return {count:points.length,inside:points.filter(p=>p.inside).length,exact:points.filter(p=>!p.error).length,
      depthErrors:points.filter(p=>!p.depthOK).length,max:Math.max(0,...points.map(p=>p.error)),
      distinct:new Set(points.filter(p=>p.inside).map(p=>p.actual.join())).size}
  }
  return {terrainPoints,all,summary:{terrain:stats(terrainPoints),all:stats(all),missing:sites.length-terrainPoints.length,extra:recorded.size-terrainPoints.length}}
}
