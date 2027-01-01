import { surface, disc } from './render'
import { heights, N, side, triangles, sample, LIMIT } from './terrain'
import { land, stone, striped, cap } from './textures'

const meshes: ReturnType<typeof surface>[] = []
export function buildLandscape() {
  disc('28bace', 0, -0.32, 0, 180, 0.2, 180)
  refreshLandscape()
}
export function refreshLandscape(){
  for(const mesh of meshes.splice(0)) mesh.dispose()
  const batches = [land, stone, striped, cap].map(material => ({
    material, v: [] as number[], u: [] as number[], i: [] as number[],
  }))
  // Only edges shared with a real plateau get a grass lip.
  const edgeKey = (a:number,b:number)=>Math.min(a,b)*side*side+Math.max(a,b)
  const capEdges = new Map<number,number>()
  const faces:number[][]=[]
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    for(const face of triangles(j*side+i)){
      faces.push(face)
      if(heights[face[0]]<=1 || !face.every(n=>heights[n]===heights[face[0]]))continue
      face.forEach((a,k)=>{
        const edge=edgeKey(a,face[(k+1)%3])
        capEdges.set(edge,(capEdges.get(edge)||0)+1)
      })
    }
  }
  const rims=new Set<number>()
  for(const face of faces){
    const edges=face.map((n,i)=>edgeKey(n,face[(i+1)%3]))
    if(edges.some(e=>capEdges.get(e)===2))
      for(const n of face)rims.add(n)
  }
  for(const face of faces){
    const points=face.map(n=>[(n%side)/2-16,Math.floor(n/side)/2-16,heights[n]])
    const [x,z]=[0,1].map(axis=>points.reduce((sum,p)=>sum+p[axis],0)/3)
    const s=sample(x,z)
    const wall=s.grade>LIMIT
    const edges=face.map((n,i)=>edgeKey(n,face[(i+1)%3]))
    const summit=!wall && s.h>1
    const isolated=summit && !edges.some(e=>capEdges.get(e)===2)
    const high=Math.max(...face.map(n=>heights[n]))
    const low=Math.min(...face.map(n=>heights[n]))
    const rail=high>1 && low<=0.8 && (x < -8 || z > 10)
    const t=batches[wall ? (rail?2:1) : isolated?1:summit?3:0]

    for(const [i,[px,pz,h]] of points.entries()){
      t.i.push(t.v.length/3)
      t.v.push(px,h,pz)
      if(wall){
        // Keep the rock grain vertical. Short walls use the same full texture
        // range as tall ones; reserve the top band for plateau boundaries.
        const u=(Math.abs(s.gx)>Math.abs(s.gz)?pz:px)/2.5
        const top=h===high && rims.has(face[i])
        const v=top ? 0.995 : 0.045+0.69*(h-low)/(high-low)
        t.u.push(u,v)
      }else if(isolated)t.u.push(px/2.5,0.45+pz/64)
      else if(summit)t.u.push(px/4,pz/4)
      else t.u.push(px/32+0.5,pz/32+0.5)
    }
  }
  batches.forEach(({v,u,i,material},n) => {
    if (i.length) meshes.push(surface(['meadow','cliffs','rail bluffs','caps'][n],v,u,i,material))
  })
}
