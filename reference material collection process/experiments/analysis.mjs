import {PNG} from 'pngjs'
import {readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

export function compare(a,b){
 const {width:w,height:h}=a
 if(w!==b.width||h!==b.height)return {state:'resolution changed'}
 const luma=({data})=>{
  const v=new Uint8Array(w*h)
  for(let i=0;i<v.length;i++)v[i]=(data[i*4]*3+data[i*4+1]*6+data[i*4+2])/10
  return v
 }
 let count=0
 for(let i=0;i<a.data.length;i+=4){
  if([0,1,2].some(k=>Math.abs(a.data[i+k]-b.data[i+k])>=12))count++
 }
 const changed=Number((100*count/(w*h)).toFixed(2))
 if(!count)return {changed,state:'no visible change'}
 const A=luma(a),B=luma(b),votes=[]
 // Match textured patches independently. Exclude top/bottom HUD and player centre.
 for(let row=1;row<=3;row++)for(let col=1;col<=5;col++){
  if(row===2&&col===3)continue
  const x=Math.floor(col*w/6),y=Math.floor(row*h/4)
  if(Math.min(x,y,w-x,h-y)<25)continue
  const points=[]
  let lo=255,hi=0
  for(let j=-8;j<=8;j+=2)for(let i=-8;i<=8;i+=2){
   const t=(y+j)*w+x+i
   points.push(t);lo=Math.min(lo,A[t]);hi=Math.max(hi,A[t])
  }
  if(hi-lo<30)continue
  let best=Infinity,next=Infinity,dx=0,dy=0
  for(let v=-16;v<=16;v++)for(let u=-16;u<=16;u++){
   let cost=0
   const shift=v*w+u
   for(const t of points)cost+=Math.abs(A[t]-B[t+shift])
   if(cost<best){next=best;best=cost;dx=u;dy=v}
   else if(cost<next)next=cost
  }
  if(best<points.length*18&&best<.85*next)votes.push({dx,dy})
 }
 const groups=votes.map(p=>votes.filter(q=>Math.abs(q.dx-p.dx)<=1&&Math.abs(q.dy-p.dy)<=1))
 const match=groups.sort((a,b)=>b.length-a.length)[0]||[]
 if(match.length<4||match.length<=votes.length/2)return {changed,state:'uncertain'}
 const median=k=>match.map(p=>p[k]).sort((a,b)=>a-b)[Math.floor(match.length/2)]
 return {changed,state:'estimated',dx:median('dx'),dy:median('dy'),matches:match.length}
}

export async function report(dir){
 const session=JSON.parse(await readFile(join(dir,'session.json'),'utf8'))
 let previous,prior,html=''
 for(const f of session.frames){
  if(!/^\d+\.png$/.test(f.file)||! /^[A-Z0-9_]+$/.test(f.key))throw Error('Invalid sample')
  const img=PNG.sync.read(await readFile(join(dir,f.file)))
  const diff=previous?compare(previous,img):{state:'baseline'}
  const registers=prior?f.gpr.flatMap((n,i)=>n===prior.gpr[i]?[]:[i]):[]
  f.analysis={...diff,changedRegisters:registers}
  const motion=diff.state==='estimated'?('Estimated shift '+diff.dx+', '+diff.dy+' px · '+diff.matches+' patches'):diff.state
  html+='<article><img src="'+f.file+'"><b>+'+Number(f.offset)+' VSyncs · '+f.key+'</b><br>'+ (diff.changed??'—')+'% changed · '+registers.length+' registers changed<br>'+motion+'</article>'
  previous=img;prior=f
 }
 await writeFile(join(dir,'analysis.json'),JSON.stringify(session,null,2))
 await writeFile(join(dir,'index.html'),'<!doctype html><meta charset=utf-8><title>Redux observation</title><style>body{font:16px/1.6 system-ui;background:#101c28;color:#c3d3df;margin:4%}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:18px}article{background:#203447;padding:16px;border-radius:12px}img{width:100%;display:block;margin-bottom:10px}b,h1{color:#79e6c5}</style><h1>Redux observation · '+session.frames.length+' samples</h1><p>Changes are relative to the previous sample. Image shift is estimated in pixels (right, down), not player or world movement. A static screen alone cannot establish a freeze.</p><main>'+html+'</main>')
 return session.frames.map(f=>({vsync:f.offset,key:f.key,changed:f.analysis.changed,shift:f.analysis.state,dx:f.analysis.dx,dy:f.analysis.dy}))
}
