import {compareMotion,rigidFit} from '../observation-interpretation-maps/entity-study.mjs'
import {parts} from '../observation-interpretation-maps/entities.mjs'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const id='2026-12-31_20-00-52_OA-013_Entity-study'
const dir=new URL('../observation-data/'+id+'/',import.meta.url)
const get=n=>JSON.parse(read(new URL(n+'.json',dir)))
const idle=get('NONE15'),right=get('RIGHT15'),a=parts(idle.data),b=parts(right.data)
const groups=compareMotion(idle.data,right.data)
const rows=groups.flatMap((g,i)=>g.filter(p=>p.target).map(p=>({...p,group:i+1,start:a[p.id-1].centre,end:b[p.target-1].centre,faces:right.stats.internal[p.target-1]})))
const moving=rows.filter(p=>p.group===4)
const fit=rigidFit(moving.map(p=>p.start),moving.map(p=>p.end))
const obj=['# OA-013 | Pivot positions at tick 15. Lines compare idle to Right, not trajectories. X,-Y,-Z.']
let index=1
const vertex=([x,y,z])=>obj.push('v '+[x,-y,-z].map(x=>x.toFixed(4)).join(' '))
for(const p of rows){
 obj.push('g C'+p.group+'_P'+p.id)
 vertex(p.start)
 if(p.shift){vertex(p.end);obj.push('l '+index+' '+(index+1));index+=2}
 else {obj.push('p '+index);index++}
}
write(new URL('../observations/'+id+'.obj',import.meta.url),obj.join('\n')+'\n',{flag:'wx'})
const html=read(new URL('entity-study.html',import.meta.url),'utf8').replace('__DATA__',JSON.stringify({rows,fit,stats:right.stats}))
write(new URL('OA-013.html',dir),html)

