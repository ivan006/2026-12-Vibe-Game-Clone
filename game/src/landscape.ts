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
  // Share summit vertices so lighting blends across the grass without
  // moving any height samples. Keep the rocky sides independently shaded.
  const summitVertices=new Map<number,number>()
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)for(const face of triangles(j*side+i)){
    const points=face.map(n=>[(n%side)/2-16,Math.floor(n/side)/2-16,heights[n]])
    const [x,z]=[0,1].map(axis=>points.reduce((sum,p)=>sum+p[axis],0)/3)
    const s=sample(x,z)
    const high=Math.max(...face.map(n=>heights[n]))
    const low=Math.min(...face.map(n=>heights[n]))
    const summit=low>1
    const wall=!summit && (high>1 || s.grade>LIMIT)
    const rail=high>1 && low<=0.8 && (x < -8 || z > 10)
    const t=batches[wall ? (rail?2:1) : summit?3:0]
    for(const [corner,[px,pz,h]] of points.entries()){
      if(summit){
        const site=face[corner]
        const existing=summitVertices.get(site)
        if(existing!==undefined){
          t.i.push(existing)
          continue
        }
        summitVertices.set(site,t.v.length/3)
      }
      t.i.push(t.v.length/3)
      t.v.push(px,h,pz)
      if(wall){
        const u=(Math.abs(s.gx)>Math.abs(s.gz)?pz:px)/2.5
        const v=h>1?0.995:0.045+0.69*(h-low)/(high-low)
        t.u.push(u,v)
      }else if(summit)t.u.push(px/4,pz/4)
      else t.u.push(px/32+0.5,pz/32+0.5)
    }
  }
  batches.forEach(({v,u,i,material},n) => {
    if (i.length) meshes.push(surface(['meadow','cliffs','rail bluffs','caps'][n],v,u,i,material))
  })
}
