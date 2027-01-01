import { heights, trees, side } from './terrain'
import { palette, loadHeightmap } from './heightmap'

export const names = ['Terrain','Foliage','Ground cover']
export const colors = [
  [...palette.keys()].map(c => '#'+c.toString(16).padStart(6,'0')),
  ['#101e30','#85d452','#20834b'],
  ['#101e30','#e5bf78','#be8260','#77bf40','#a69bb8']
]
export const levels = [...palette.values()]
export const labels = [
  ['Water','Plain','Rise','Bank','Hill','Plateau','Rock','Ridge','Peak'].map((s,i)=>s+'  '+levels[i]),
  ['Erase','Sapling','Tree'], ['Original','Sand','Clay','Grass','Stone']
]
export const size = side*side
export const key = (slot:number) => 'tea.world.v1.'+slot
export let cover = new Uint8Array(size)
export type World = Uint8Array[]
export function png(layer:number, data:Uint8Array) {
  const c=document.createElement('canvas')
  c.width=c.height=side
  const g=c.getContext('2d')!
  data.forEach((v,k)=>{
    g.fillStyle=colors[layer][v]
    g.fillRect(k%side,Math.floor(k/side),1,1)
  })
  return c.toDataURL()
}
export async function pixels(src:string,layer:number,convert=false) {
  const image=new Image()
  image.src=src
  await image.decode()
  if (!convert && (image.width!==side || image.height!==side)) throw Error('Use a 65 × 65 image or enable colour matching.')
  const c=document.createElement('canvas')
  c.width=c.height=side
  const g=c.getContext('2d')!
  g.imageSmoothingEnabled=false
  g.drawImage(image,0,0,side,side)
  const p=g.getImageData(0,0,side,side).data
  const rgb=colors[layer].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)))
  const result=new Uint8Array(size)
  for(let k=0;k<size;k++){
    if(convert && p[k*4+3]<128) continue
    let best=Infinity
    rgb.forEach((color,i)=>{
      const d=color.reduce((s,v,j)=>s+(v-p[k*4+j])**2,0)
      if(d<best){best=d;result[k]=i}
    })
    if(!convert && (best || p[k*4+3]!==255)) throw Error('Unknown colour at '+k%side+', '+Math.floor(k/side)+'. Enable colour matching to convert.')
  }
  return result
}
export function index(k:number) {return (side-1-Math.floor(k/side))*side+k%side}
export async function readWorld(slot:number):Promise<World>{
  const raw=slot && localStorage.getItem(key(slot))
  if(raw){
    const files=JSON.parse(raw)
    if(!Array.isArray(files)||files.length!==3||files.some(s=>typeof s!=='string'||!s.startsWith('data:image/png;base64,'))) throw Error('Invalid saved world')
    return Promise.all(files.map((s,i)=>pixels(s,i)))
  }
  const h=await loadHeightmap(side)
  const foliage=new Uint8Array(size)
  for(const [x,z,r] of trees) foliage[Math.round(32-2*z)*side+Math.round(32+2*x)]=r<0.9?1:2
  return [Uint8Array.from(h,(_,i)=>levels.indexOf(h[index(i)])),foliage,new Uint8Array(size)]
}
export function applyWorld([land,plants,surface]:World, custom:boolean){
  land.forEach((v,k)=>heights[index(k)]=levels[v])
  cover.set(surface)
  if(!custom) return
  trees.length=0
  // Keep dense imported layers intact while limiting the number of animated blockers.
  const count=plants.reduce((n,v,k)=>n+Number(v>0 && land[k]>0 && land[k]<6),0)
  let budget=0
  plants.forEach((v,k)=>{
    if(!v || !land[k] || land[k]>=6)return
    budget+=Math.min(count,256)
    if(budget<count)return
    budget-=count
    trees.push([k%side/2-16,16-Math.floor(k/side)/2,v===1?0.65:1])
  })
}
