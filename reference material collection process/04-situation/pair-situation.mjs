import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {PNG} from 'pngjs'
import {predict} from '../03-understand/camera.mjs'
import {parts,clusters} from '../03-understand/entities.mjs'
const root=new URL('../',import.meta.url)
const dir=new URL('02-scout/raw-data/2026-12-31_20-11-55_OA-016_Combined/',root)
const situationFile=new URL('04-situation/situations/2026-12-31_20-11-55_SC-001_Field-study.obj',root)
const obj=read(situationFile,'utf8')
const reference=new URL(situationFile.href.replace(/\.obj$/,'.png'))
const shot=tick=>tick===18?reference:new URL('screen'+tick+'.png',dir)
const {data}=JSON.parse(read(new URL('02-scout/raw-data/2026-12-31_20-08-05_OA-015_UV-check/RIGHT15.json',root)))
const ctrl=[...data.reference,...data.rows[0].slice(12,15)]
const terrain=[],v=[],markers=[[],[],[],[]],motion=[]
let group=-1
for(const line of obj.split(/\r?\n/)){
 const [op,...args]=line.split(' '),a=args.map(Number)
 if(op==='o')group++
 if(op==='v'){
  const p=[a[0],-a[1],-a[2]]
  v.push(p)
  if(group>0&&group<=4)markers[group-1].push(p)
 }
 if(op==='f'&&group===0)terrain.push(a.map(i=>predict(v[i-1].map(Math.round),ctrl).xy))
 if(op==='l')motion.push(a.map(i=>predict(v[i-1].map(Math.round),ctrl).xy))
}
const groups=clusters(parts(data)),err=[]
const dots=markers.map((points,k)=>{
 const out=[],samples=groups[k].flatMap(g=>g.samples)
 for(let i=0;i<points.length;i+=8){
  const c=[0,1,2].map(j=>points.slice(i,i+8).reduce((s,p)=>s+p[j]/8,0))
  const actual=samples.find(p=>Math.hypot(...p.point.map((x,j)=>x-c[j]))<.001)
  if(!actual)throw Error('Unmatched centre')
  const xy=predict(c.map(Math.round),ctrl).xy
  err.push(Math.hypot(xy[0]-actual.xy[0],xy[1]-actual.xy[1]))
  out.push(xy)
 }
 return out
})
const inside=([x,y])=>x>=0&&x<640&&y>=0&&y<238
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
function hull(points){
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function chain(a){const h=[];for(const p of a){while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();h.push(p)}return h.slice(0,-1)}
 return [...chain(sorted),...chain(sorted.reverse())]
}
function score(png,points){
 const h=hull(points),hits=[]
 for(let j=0;j<h.length;j++){
  const a=h[j],b=h[(j+1)%h.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
  for(let t=0;t<len;t++){
   function sample(d){
    const x=Math.round(a[0]+(dx*t-dy*d)/len),y=Math.round(a[1]+(dy*t+dx*d)/len)
    if(!inside([x,y]))return null
    const i=(y*640+x)*4
    return png.data.subarray(i,i+3)
   }
   const l=sample(-2),r=sample(2)
   if(l&&r)hits.push(Math.hypot(...Array.from(l,(n,i)=>n-r[i])))
  }
 }
 return hits.length?Math.round(hits.reduce((a,b)=>a+b,0)/hits.length):null
}
const scores=[13,14,15,16,17,18].map(tick=>{
 const png=PNG.sync.read(read(shot(tick)))
 if(png.width!==640||png.height!==238)throw Error('Unexpected screenshot dimensions')
 return {tick,contrast:dots.map(p=>score(png,p))}
})
console.log(scores,err.length,err.filter(n=>n===0).length,Math.max(...err))
console.log(dots.map(g=>[g.length,g.filter(inside).length,...[0,1].map(i=>[Math.min(...g.map(p=>p[i])),Math.max(...g.map(p=>p[i]))])]))


const mask=new Uint8Array(640*238)
for(const face of terrain){
 for(let j=1;j<face.length-1;j++){
  const t=[face[0],face[j],face[j+1]]
  const lo=k=>Math.floor(Math.min(...t.map(p=>p[k]))),hi=k=>Math.ceil(Math.max(...t.map(p=>p[k])))
  if(!cross(...t))continue
  for(let y=Math.max(0,lo(1));y<Math.min(238,hi(1));y++)for(let x=Math.max(0,lo(0));x<Math.min(640,hi(0));x++){
   const signs=t.map((a,i)=>cross(a,t[(i+1)%3],[x+.5,y+.5]))
   if(signs.every(n=>n>=0)||signs.every(n=>n<=0))mask[y*640+x]=1
  }
 }
}
const coverage=(100*mask.reduce((a,b)=>a+b,0)/mask.length).toFixed(1)
console.log('terrain footprint',coverage)
const images=Object.fromEntries(scores.map(({tick})=>[tick,read(shot(tick)).toString('base64')]))
const payload={images,dots,terrain,motion,scores,coverage,exact:err.filter(e=>!e).length,max:Math.max(...err)}
write(new URL('SC-001-pair.html',dir),read(new URL('04-situation/pair-situation.html',root),'utf8').replace('__PAYLOAD__',()=>JSON.stringify(payload)))

