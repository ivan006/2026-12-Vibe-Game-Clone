import {parts,clusters} from '../03-understand/entities.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {situation} from './situation.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

export function samplesByCluster({data,packets}){
 const groups=parts(data),lookup=new Map()
 for(const part of groups)for(const sample of part.samples){
   const [x,y]=sample.xy,key=y<<16|(x&65535)
   lookup.set(key,lookup.has(key)?null:{part,sample})
 }
 const supported=new Set()
 let matches=0
 for(const {xy} of packets){
   const refs=xy.map(key=>lookup.get(key))
   if(new Set(xy).size!==xy.length||refs.some(p=>!p||p.part!==refs[0].part))continue
   matches++
   for(const p of refs)supported.add(p.sample)
 }
 const observations=clusters(groups).map((group,i)=>{
   const out=['# OA-016 C'+(i+1)+' | RIGHT15 | X,-Y,-Z | terrain frame',
     '# Diagnostic markers. Coral = no unique polygon support. No entity surfaces inferred.','s off']
   let offset=0
   for(const part of group){
    for(const confirmed of [true,false]){
     const samples=part.samples.filter(p=>supported.has(p)===confirmed)
     if(!samples.length)continue
     out.push('g P'+part.id+(confirmed?'_supported':'_unresolved'))
     const color=!confirmed?'1 0.34 0.4':i===3?'0.27 0.68 1':'0.68 0.96 0.28'
     for(const {point:[x,y,z]} of samples){
       const h=i===3?8:17
       for(const dz of [-h,h])for(const [dx,dy] of [[-h,-h],[h,-h],[h,h],[-h,h]])
        out.push('v '+[x+dx,-y+dy,-z+dz].map(n=>n.toFixed(4)).join(' ')+' '+color)
       for(const face of [[1,4,3,2],[5,6,7,8],[1,2,6,5],[4,8,7,3],[1,5,8,4],[2,3,7,6]])
        out.push('f '+face.map(n=>n+offset).join(' '))
       offset+=8
     }
    }
   }
   return out.join('\n')+'\n'
 })
 return {observations,matches,supported:supported.size,total:groups.reduce((n,p)=>n+p.samples.length,0)}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=new URL('../',import.meta.url)
 const old=name=>({name,obj:read(new URL('03-understand/observations/'+name,root),'utf8')})
 const terrain=old('2026-12-31_19-27-06_OA-010_Terrain-surface.obj')
 const motion=old('2026-12-31_20-00-52_OA-013_Entity-study.obj')
 const capture=JSON.parse(read(new URL('02-scout/raw-data/2026-12-31_20-08-05_OA-015_UV-check/RIGHT15.json',root)))
 const {observations,matches,supported,total}=samplesByCluster(capture)
 const id='2026-12-31_20-11-55'
 const added=observations.map((obj,i)=>({name:id+'_OA-016_C'+(i+1)+'.obj',obj}))
 const sources=[terrain,...added,motion]
 const combined=situation(sources)
 mkdirSync(new URL('04-situation/situations/',root),{recursive:true})
 for(const {name,obj} of added)write(new URL('03-understand/observations/'+name,root),obj,{flag:'wx'})
 write(new URL('04-situation/situations/'+id+'_SC-001_Field-study.obj',root),combined,{flag:'wx'})
 write(new URL('04-situation/situations/'+id+'_SC-001_Field-study.png',root),read(new URL('02-scout/raw-data/2026-12-31_20-11-55_OA-016_Combined/screen18.png',root)),{flag:'wx'})
 console.log({matches,supported,total,objects:sources.length})
}
