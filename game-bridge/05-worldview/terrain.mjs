import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

// Explicitly select one terrain object per situation. OBJ indices span all objects.
export function surface(text,name){
  const vertices=[],faces=new Map(),sites=new Map()
  let active=false
  for(const line of text.split(/\r?\n/)){
    const [op,...args]=line.split('#')[0].trim().split(/\s+/)
    if(op==='o') active=args.join(' ')===name
    if(op==='v') vertices.push(args.slice(0,3).map(Number))
    if(!active || op!=='f') continue
    const points=args.map(arg=>{
      const n=Number(arg.split('/')[0])
      const point=vertices[n<0?vertices.length+n:n-1]
      if(!Number.isInteger(n)||point?.length!==3||!point.every(Number.isFinite)) throw Error('Invalid vertex')
      const [x,y,z]=point,key=x+','+z
      if(sites.has(key)&&sites.get(key)!==y) throw Error('Multiple heights at '+key)
      sites.set(key,y)
      return point
    })
    if(points.length<3||points.length>4||new Set(points.map(String)).size!==points.length) throw Error('Invalid terrain face')
    const area=points.reduce((sum,[x,,z],i)=>{
      const [a,,b]=points[(i+1)%points.length]
      return sum+x*b-z*a
    },0)
    if(!area) throw Error('Degenerate terrain face')
    const keys=points.map(String)
    const rotations=seq=>seq.map((_,i)=>seq.slice(i).concat(seq.slice(0,i)).join('|'))
    faces.set([...rotations(keys),...rotations(keys.reverse())].sort()[0],points)
  }
  if(!faces.size) throw Error('No terrain faces for '+name)
  return {sites,faces}
}

export function combine(first,second){
  const a=surface(first.obj,first.name),b=surface(second.obj,second.name)
  let sharedSites=0
  for(const [key,height] of b.sites) if(a.sites.has(key)){
    if(a.sites.get(key)!==height) throw Error('Height conflict at X,Z '+key+': '+a.sites.get(key)+' vs '+height)
    sharedSites++
  }
  const groups={first:[],shared:[],second:[]}
  for(const [key,face] of a.faces) groups[b.faces.has(key)?'shared':'first'].push(face)
  for(const [key,face] of b.faces) if(!a.faces.has(key)) groups.second.push(face)
  if(!groups.shared.length) throw Error('No shared face. Alignment unverified.')
  const ids=new Map(),lines=[],colors={first:'0.14 0.65 0.74',shared:'1 0.73 0.18',second:'0.55 0.78 0.32'}
  for(const [group,faces] of Object.entries(groups)){
    if(!faces.length) continue
    lines.push('g '+group)
    for(const face of faces) lines.push('f '+face.map(point=>{
      const vertex=point.join(' ')+' '+colors[group]
      if(!ids.has(vertex)) ids.set(vertex,ids.size+1)
      return ids.get(vertex)
    }).join(' '))
  }
  const stats={sharedSites,firstOnly:groups.first.length,sharedFaces:groups.shared.length,secondOnly:groups.second.length,totalFaces:a.faces.size+groups.second.length}
  const obj=['# '+JSON.stringify(stats),'# Sources '+first.name+' / '+second.name,'o Terrain',...Array.from(ids.keys(),key=>'v '+key),'s off',...lines,''].join('\n')
  return {stats,obj}
}

export function demo(){
  function patch(start,end){
    const rows=['o Terrain']
    for(let x=start;x<=end;x++)for(let z=0;z<=8;z++){
      const height=Math.max(0,Math.min(2,4-Math.max(Math.abs(x-6),Math.abs(z-4))))
      rows.push('v '+[x,height*0.55,z].join(' '))
    }
    for(let x=start;x<end;x++)for(let z=0;z<8;z++){
      if(x===2&&z===2)continue
      const n=(x-start)*9+z+1
      rows.push('f '+[n,n+1,n+10,n+9].join(' '))
    }
    return {name:'Terrain',obj:rows.join('\n')}
  }
  return [patch(0,7),patch(5,12)]
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2)
  const example=args.length===1&&args[0]==='--demo'
  if(!example&&args.length!==4)throw Error('Use --demo or first.obj objectName second.obj objectName')
  const inputs=example?demo():[0,2].map(i=>({obj:readFileSync(args[i],'utf8'),name:args[i+1]}))
  const {stats,obj}=combine(...inputs)
  const dir=new URL('./worldviews/',import.meta.url)
  mkdirSync(dir,{recursive:true})
  const file=new URL(new Date().toISOString().replace(/[:.]/g,'-')+(example?'_Demo':'_Terrain')+'.obj',dir)
  writeFileSync(file,obj,{flag:'wx'})
  console.log(stats,fileURLToPath(file))
}
