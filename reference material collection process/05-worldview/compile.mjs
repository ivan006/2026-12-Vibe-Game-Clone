// Compile the most recent situations into one terrain worldview.
// Terrain surfaces are merged. Entity markers seen at one spot in 3+ situations
// are grouped as repeated (possibly static). The rest stay tagged by situation.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

// A marker is a set of connected faces. A pyramid (5 vertices) marks its tip,
// an older cube (8 vertices) marks its centre.
export function markers({obj}){
  const vertices=[],faces=[],parent=new Map()
  const root=i=>{while(parent.get(i)!==i) i=parent.get(i);return i}
  let entity=false
  for(const line of obj.split(/\r?\n/)){
    const [op,...args]=line.trim().split(/\s+/)
    if(op==='v') vertices.push(args.map(Number))
    if(op==='o') entity=/Entities$/.test(args[0])
    if(op!=='f'||!entity) continue
    const ids=args.map(n=>Number(n)-1)
    for(const i of ids) if(!parent.has(i)) parent.set(i,i)
    for(const i of ids) parent.set(root(i),root(ids[0]))
    faces.push(ids)
  }
  const shapes=new Map()
  for(const ids of faces){
    const key=root(ids[0])
    if(!shapes.has(key)) shapes.set(key,[])
    shapes.get(key).push(ids)
  }
  const found=new Map()
  for(const shape of shapes.values()){
    const ids=[...new Set(shape.flat())].sort((a,b)=>a-b)
    const point=ids.length===5?vertices[ids[0]]:[0,1,2].map(i=>ids.reduce((t,n)=>t+vertices[n][i],0)/ids.length)
    found.set(point.slice(0,3).map(Math.round).join(),shape.map(face=>face.map(n=>vertices[n])))
  }
  return found
}

// Preserve measured surfaces per situation. Vertex and UV indices are global in each OBJ.
function appendSurfaces(files,out,vertexCount){
  let uvCount=0,faceCount=0
  for(const {id,obj} of files){
    const vertices=[null],uvs=[null],vMap=new Map(),uvMap=new Map()
    let source=null
    for(const line of obj.split(/\r?\n/)){
      const [op,...args]=line.trim().split(/\s+/)
      if(op==='v')vertices.push(line)
      if(op==='vt')uvs.push(line)
      if(op==='o'){
        source=/Entity-surfaces$/.test(args[0])?args[0]:null
        if(source)out.push('o '+id+'_'+source,'g '+id+'_'+source)
      }
      if(!source)continue
      if(op==='g')out.push('g '+id+'_'+args.join('_'))
      if(op!=='f')continue
      const corners=args.map(token=>{
        const [v,t]=token.split('/').map(Number)
        if(!vertices[v]||(token.includes('/')&&!uvs[t]))throw Error('Invalid surface index in '+id)
        if(!vMap.has(v)){out.push(vertices[v]);vMap.set(v,++vertexCount)}
        if(!t)return vMap.get(v)
        if(!uvMap.has(t)){out.push(uvs[t]);uvMap.set(t,++uvCount)}
        return vMap.get(v)+'/'+uvMap.get(t)
      })
      out.push('f '+corners.join(' '))
      faceCount++
    }
  }
  return faceCount
}

export function compile(files){
  const cells=new Map(),heights=new Map(),used=[],skipped=[]
  for(const {id,obj} of files){
    const vertices=[],found=new Map()
    let terrain=false,drawn=false
    for(const line of obj.split(/\r?\n/)){
      const [op,...args]=line.trim().split(/\s+/)
      if(op==='v') vertices.push(args.map(Number))
      if(op==='o') terrain=/Terrain-surface$/.test(args[0])
      if(op==='g') drawn=!line.includes('__inferred_')
      if(op!=='f'||!terrain) continue
      const points=args.map(n=>vertices[Number(n)-1])
      const key=[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[2]))].join()
      if(!found.has(key)) found.set(key,{drawn,faces:[]})
      found.get(key).faces.push(points)
    }
    if(!found.size){skipped.push(id);continue}
    used.push(id)
    for(const [key,cell] of found){
      for(const [x,y,z] of cell.faces.flat()){
        const site=x+','+z
        if(!heights.has(site)) heights.set(site,new Set())
        heights.get(site).add(y)
      }
      // Drawn evidence beats inference. Otherwise the newer situation wins.
      if(!cells.get(key)?.drawn||cell.drawn) cells.set(key,cell)
    }
  }
  const ids=new Map(),groups={drawn:[],inferred:[]}
  const conflicts=[...heights].filter(([,h])=>h.size>1).map(([site])=>site)
  const bad=new Set(conflicts)
  for(const {drawn,faces} of cells.values()){
    if(faces.flat().some(([x,,z])=>bad.has(x+','+z))) continue
    for(const face of faces) groups[drawn?'drawn':'inferred'].push('f '+face.map(p=>{
      const v=p.join(' ')
      if(!ids.has(v)) ids.set(v,ids.size+1)
      return ids.get(v)
    }).join(' '))
  }
  const seen=new Map()
  for(const file of files) for(const [key,faces] of markers(file)){
    if(!seen.has(key)) seen.set(key,{faces,in:[]})
    seen.get(key).in.push(file.id)
  }
  let repeated=0,single=0
  for(const marker of seen.values()){
    const fixed=marker.in.length>=3
    fixed?repeated++:single++
    const name=fixed?'entities_repeated':'entities_'+marker.in.at(-1)
    groups[name]??=[]
    for(const face of marker.faces) groups[name].push('f '+face.map(p=>{
      const v=p.join(' ')
      if(!ids.has(v)) ids.set(v,ids.size+1)
      return ids.get(v)
    }).join(' '))
  }
  const stats={repeatedMarkers:repeated,otherMarkers:single,situations:used.length,skipped,drawnFaces:groups.drawn.length,inferredFaces:groups.inferred.length,conflictingPoints:conflicts.length}
  const out=['# Worldview | '+used.join(' '),'# '+JSON.stringify(stats),'o Worldview',...[...ids.keys()].map(v=>'v '+v),'s off']
  for(const [name,faces] of Object.entries(groups)) if(faces.length) out.push('g '+name,...faces)
  stats.entitySurfaceFaces=appendSurfaces(files,out,ids.size)
  out[1]='# '+JSON.stringify(stats)
  return {stats,obj:out.join('\n')+'\n',faces:ids.size}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=new URL('../04-situation/situations/',import.meta.url)
  const all=readdirSync(dir).filter(f=>f.endsWith('.obj')).sort()
  const n=Number(process.argv[2])
  if(!Number.isInteger(n)||n<1||n>all.length) throw Error('Enter a whole number from 1 to '+all.length)
  const files=all.slice(-n).map(f=>({id:f.match(/SC-\d+/)?.[0]??f,obj:readFileSync(new URL(f,dir),'utf8')}))
  const {stats,obj,faces}=compile(files)
  if(!faces) throw Error('No terrain surfaces to compile in those situations')
  const out=new URL('./worldviews/',import.meta.url)
  mkdirSync(out,{recursive:true})
  const stamp=new Date().toISOString().replace(/[:.]/g,'-')
  const target=new URL(stamp+'_'+files[0].id+'-to-'+files.at(-1).id+'_Worldview.obj',out)
  writeFileSync(target,obj,{flag:'wx'})
  console.log(stats)
  console.log('Saved '+fileURLToPath(target))
}
