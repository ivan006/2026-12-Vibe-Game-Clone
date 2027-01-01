import { heights, trees, side } from './terrain'
import { palette, loadHeightmap } from './heightmap'

export const names = ['Terrain','Foliage','Ground cover']
export const colors = [
  [...palette.keys()].map(c => '#'+c.toString(16).padStart(6,'0')),
  ['#000000','#b5e61d','#22b14c'],
  ['#000000','#efe4b0','#b97a57','#b5e61d','#7092be']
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
let original: number[] | undefined
export function originalTerrain(){
  return original?.every((h,i)=>h===heights[i]) ?? false
}
export async function readWorld(slot:number):Promise<World>{
  if(slot){
    // A standalone slot still works if the starter PNG is unavailable.
    if(!original){
      try{original=await pixels("./heightmap.png",0).then(a=>Array.from(a,(_,i)=>levels[a[index(i)]]))}
      catch{ /* Use terrain-derived ground cover. */ }
    }
    return Promise.all(['terrain','foliage','ground-cover'].map(async(name,i)=>{
      const response=await fetch('./worlds/world-'+slot+'/'+name+'.png',{cache:'no-store'})
      if(!response.ok)throw Error('Missing '+name+' in World '+slot)
      const url=URL.createObjectURL(await response.blob())
      try{return await pixels(url,i)}finally{URL.revokeObjectURL(url)}
    }))
  }
  const h=original ??= await loadHeightmap(side)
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

export async function saveWorld(slot:number,world:World){
  const response=await fetch('/api/worlds/'+slot,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(world.map(a=>Array.from(a)))
  })
  const type=response.headers.get('content-type')||''
  if(!response.ok || !type.includes('application/json')){
    const reason=type.includes('text/html') || response.status===404
      ? 'The file-saving service is missing. Restart the game server with Play.cmd.'
      : (await response.text()).slice(0,300)
    throw Error('HTTP '+response.status+' · '+location.host+' · '+reason)
  }
  if(!(await response.json()).saved)throw Error('The server did not confirm the save.')
}

const draftKey=(slot:number)=>'tea.draft.v1.'+slot
const memory=new Map<number,World>()
export function keepDraft(slot:number,world:World){
  memory.set(slot,world)
  try{
    localStorage.setItem(draftKey(slot),JSON.stringify(world.map(a=>Array.from(a))))
    return true
  }catch{return false}
}
export function forgetDraft(slot:number){
  memory.delete(slot)
  try{localStorage.removeItem(draftKey(slot))}catch{}
}
export function draft(slot:number):World|undefined{
  if(memory.has(slot))return memory.get(slot)
  try{
    const raw=localStorage.getItem(draftKey(slot))
    if(!raw)return
    const layers=JSON.parse(raw)
    if(Array.isArray(layers)&&layers.length===3&&layers.every((a,i)=>Array.isArray(a)&&a.length===size&&
      a.every(v=>Number.isInteger(v)&&v>=0&&v<colors[i].length)))return layers.map(a=>Uint8Array.from(a))
  }catch{}
}

function equal(a:World,b:World){
  return a.every((layer,i)=>layer.every((v,k)=>v===b[i][k]))
}

// Retain legacy browser data as a backup. Never replace an edited world on startup.
export async function migrateWorlds(){
  for(const slot of [1,2,3]){
    try{
      const raw=localStorage.getItem(key(slot))
      if(!raw||localStorage.getItem(key(slot)+'.copied'))continue
      const files=JSON.parse(raw)
      if(!Array.isArray(files)||files.length!==3||files.some(s=>typeof s!=='string'||!s.startsWith('data:image/png;base64,')))throw Error('Invalid browser backup')
      const old=await Promise.all(files.map((s,i)=>pixels(s,i)))
      const disk=await readWorld(slot)
      if(!equal(old,disk)){
        if(!equal(disk,await readWorld(0)))throw Error('World files have already changed.')
        if(draft(slot)||!keepDraft(slot,old))continue
      }
      localStorage.setItem(key(slot)+'.copied','1')
    }catch(error){console.warn('World '+slot+' browser backup retained.',error)}
  }
}
