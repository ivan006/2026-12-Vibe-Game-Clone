import {quotient} from '../04-understanding/gte-divide.mjs'
import {machine} from './gte.mjs'
import {writeFile,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const I=[4096,0,0,0,4096,0,0,0,4096]
const cases=[]
function add(name,x,y,z,m=I,vz=0,ox=0,oy=0,tx=0){
 cases.push({name,a:[...m,tx,0,z,ox,oy,128,x,y,vz]})
}
add('Quarter turn',32,16,256,[0,-4096,0,4096,0,0,0,0,4096],0,160,120)
add('Negative fraction',-31,-17,256)
add('Depth 257',257,-257,257)
add('Depth 1023',1023,-1023,1023)
for(const z of [65,64,63,1,0,-1])add('Near depth '+z,30,-30,z)
add('At screen edge',2046,-2048,256)
add('Past screen edge',2048,-2050,256)
add('Depth overflow',300,-300,65536)
add('Transform overflow',100,0,4096,I,0,0,0,32760)
for(let step=0;step<24;step++){
 const angle=step*Math.PI/12,c=Math.round(4096*Math.cos(angle)),s=Math.round(4096*Math.sin(angle))
 for(let i=0;i<8;i++)add('Cube '+step+' / '+i,i&1?60:-60,i&2?60:-60,257,[c,0,s,0,4096,0,-s,0,c],i&4?60:-60,160,120)
}
const {trace,dir}=await machine(cases.map(c=>c.a))
const frames=trace.trim().split(/\r?\n/).map(s=>JSON.parse(s))
assert.equal(frames.length,2*cases.length)
const signed=x=>x<<16>>16
const unpack=x=>[signed(x),x>>16]
const results=cases.map(({name,a},i)=>{
 const pre=frames[2*i],post=frames[2*i+1]
 assert.equal(pre.index,i+1);assert.equal(post.index,i+1)
 assert.equal(pre.label,'before');assert.equal(post.label,'after')
 const c=pre.control,d=post.data
 const m=c.slice(0,5).flatMap(unpack).slice(0,9)
 const v=[...unpack(pre.data[0]),signed(pre.data[1])]
 assert.deepEqual([...m,...c.slice(5,8).map(n=>n|0),c[24]>>16,c[25]>>16,c[26],...v],a.map(n=>n||0))
 const xyz=[0,1,2].map(j=>Math.floor(v.reduce((sum,n,k)=>sum+n*m[3*j+k],(c[5+j]|0)*4096)/4096))
 const z=xyz[2],h=c[26],factor=d[24]
 const xy=unpack(d[14])
 const offsets=[c[24]>>16,c[25]>>16]
 const raw=z>0?xyz.slice(0,2).map((x,k)=>offsets[k]+x*h/z):null
 const ideal=raw?.map(Math.floor)??null
 const delta=ideal?.map((x,k)=>xy[k]-x)??null
 const depth=Math.max(0,Math.min(65535,z)),predictedFactor=quotient(h,depth)
 const replay=xyz.slice(0,2).map((x,k)=>Math.max(-1024,Math.min(1023,Math.floor(offsets[k]+Math.max(-32768,Math.min(32767,x))*predictedFactor/65536))))
 return {name,v,xyz,raw,ideal,xy,delta,depth,predictedFactor,zOut:d[19],factor,flags:post.control[31].toString(16),replay}
})
await writeFile(join(dir,'cases.json'),JSON.stringify(results,null,2))
console.log(dir)
for(const r of results.slice(0,14))console.log(r.name,r.ideal,r.xy,r.factor,r.flags)
console.log('cube differences',results.slice(14).filter(r=>r.delta.some(Boolean)).length,'replay errors',results.filter(r=>r.xy.some((n,i)=>n!==r.replay[i])).length)
const misses=results.filter(r=>r.factor!==r.predictedFactor||r.depth!==r.zOut||r.xy.some((n,i)=>n!==r.replay[i]))
console.log('Independent factor, depth or pixel mismatches',misses.length)
if(misses.length)process.exitCode=1
else await writeFile(join(dir,'lab.html'),(await readFile(new URL('./geometry-lab.html',import.meta.url),'utf8')).replace('/*RESULTS*/',JSON.stringify(results)))
