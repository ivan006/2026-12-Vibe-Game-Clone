import {entityMarkers} from '../03-understand/entities.mjs'
import {surfaceOBJ} from '../03-understand/surface.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {motion} from '../03-understand/motion.mjs'
import {projectGroups} from '../03-understand/projection.mjs'
import {terrain} from '../03-understand/terrain.mjs'
import {matchPackets} from '../01-run-world/runtime.mjs'
import {diagonals} from '../03-understand/diagonals.mjs'

const palette='60edff ff805e ffd854 e599ff 71ff99 ffaad5 91aaff ffab50 1ce2ae ff608b bdef54 f6eeff d3a165 849cff f666ff'.split(' ')
const heights={'-256':'ff91bc',0:'6593ad',256:'54d5ce',384:'abeb62',768:'ffdd55',1536:'eaa879',1792:'ff7768',2048:'e3adff'}

export function interpret(data) {
  if(data.type==='entities')return entityMarkers(data)
  const groups=new Map()
  function add(name,color,point) {
    if (!groups.has(name)) groups.set(name,{name,color,points:[]})
    groups.get(name).points.push(point)
  }
  if(data.type==='terrain') {
    const grid=terrain(data.rows,data.pc)
    if(!grid.match && grid.reason!=='missing or incomplete grid') throw Error(grid.reason)
    const seen=new Set()
    for(const r of data.rows) {
      if(r[0]!==data.pc) throw Error('Unexpected terrain PC')
      const key=[r[1],r[3]].join()
      if(seen.has(key)) continue
      seen.add(key)
      add('H'+(-r[2]),heights[-r[2]]??'ffffff',r.slice(1,4))
    }
    const stats={grid}
    if(data.packets) stats.diagonals=diagonals({rows:data.rows,h:matchPackets(data.rows,data.packets)})
    return {groups,half:72,stats}
  }
  if(data.type==='projection') {
    const projected=projectGroups(data.rows)
    if(projected.mismatches) throw Error('Depth mismatches in projection')
    const ordered=[...projected.groups.values()].sort((a,b)=>b.size-a.size)
    ordered.forEach((g,i)=>{for(const key of g) add('T'+(i+1),palette[i%palette.length],key.split(',').map(Number))})
    return {groups,half:12,stats:{outside:projected.outside}}
  }
  if(data.type==='motion') {
    const stats=motion(...data.samples,(name,p)=>{
      if(name!=='unclassified') add(name+'_shift',name==='shared'?'47edb2':'ff7054',p)
    })
    return {groups,half:60,stats}
  }
  throw Error('Unknown observation type')
}

// Marker pyramids only. The first vertex of each is the tip: the measured point. No links between samples, including across missing cells.
export function toOBJ(data) {
  const {groups,half,stats}=interpret(data)
  const out=['# '+data.type+' | measured centres X,-Y,-Z | '+JSON.stringify(stats),'s off']
  const faces=[[2,3,4,5],[1,3,2],[1,4,3],[1,5,4],[1,2,5]]
  let base=0
  for(const {name,color,points} of groups.values()) {
    out.push('g '+name)
    const rgb=color.match(/../g).map(h=>(parseInt(h,16)/255).toFixed(6)).join(' ')
    for(const [x,y,z] of points) {
      out.push(['v',x,-y,-z,rgb].join(' '))
      for(const [dx,dz] of [[-half,-half],[half,-half],[half,half],[-half,half]])
        out.push(['v',x+dx,-y-2*half,-z+dz,rgb].join(' '))
      for(const face of faces) out.push('f '+face.map(i=>base+i).join(' '))
      base+=5
    }
  }
  if(!base) throw Error('No measured points to export')
  return out.join('\n')+'\n'
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [file,id,mode]=process.argv.slice(2)
  if(!/^\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d_[A-Za-z0-9_-]+$/.test(id??'')) throw Error('Use YYYY-MM-DD_HH-MM-SS_Name')
  if(mode && mode!=='--surface') throw Error('Unknown export mode')
  const data=JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))
  let obj
  if(mode) obj=surfaceOBJ(data)
  else if(data.type==='terrain') {
    // Terrain observations infer surfaces. Markers only if no cell is complete.
    try { obj=surfaceOBJ(data) }
    catch(e) { if(e.message!=='No complete supported cells') throw e; obj=toOBJ(data) }
  } else obj=toOBJ(data)
  const dir=new URL('../03-understand/observations/',import.meta.url)
  mkdirSync(dir,{recursive:true})
  const target=new URL(id+'.obj',dir)
  writeFileSync(target,obj,{flag:'wx'})
  console.log(fileURLToPath(target))
}
