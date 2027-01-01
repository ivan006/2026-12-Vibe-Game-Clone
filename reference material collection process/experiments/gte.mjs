import {readFile,writeFile,mkdir,mkdtemp,readdir,copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {dirname,join,basename} from 'node:path'

import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const signed16=n=>n<<16>>16
const unpack=n=>[signed16(n),n>>16]

// Restricted to the non-saturating, sf=1, exact power-of-two test cases.
export function project({data,control:c},i){
 const v=[...unpack(data[2*i]),signed16(data[2*i+1])]
 const matrix=c.slice(0,5).flatMap(unpack)
 const xyz=[0,1,2].map(row=>Math.floor(v.reduce((sum,x,k)=>sum+x*matrix[row*3+k],(c[5+row]|0)*4096)/4096))
 const [x,y,z]=xyz
 const h=c[26]&65535
 if(z<=0||z>65535||(z&(z-1))||h>=2*z||[x,y].some(n=>n< -32768||n>32767))throw Error('Outside fixture range')
 const xy=[x,y].map((n,j)=>Math.floor(((c[24+j]|0)+n*h*65536/z)/65536))
 if(xy.some(n=>n< -1024||n>1023))throw Error('Screen saturation outside fixture range')
 return {v,xy,z}
}
export function verify(text){
 const frames=text.trim().split(/\r?\n/).map(line=>JSON.parse(line))
 assert.deepEqual(frames.map(f=>f.label),['before','single','triple','end'])
 const [before,single,triple]=frames
 const results=[]
 for(const [src,dst,count] of [[before,single,1],[single,triple,3]]){
  assert.equal(dst.control[31],0,'Unexpected GTE flags')
  for(let i=0;i<count;i++){
   const expected=project(src,i)
   const actual=unpack(dst.data[15-count+i])
   assert.deepEqual(actual,expected.xy)
   assert.equal(dst.data[20-count+i],expected.z)
   results.push({op:count===1?'RTPS':'RTPT',...expected,actual})
  }
 }
 return results
}
export async function machine(cases){
 const root=dirname(fileURLToPath(import.meta.url))
 const {emulator}=JSON.parse((await readFile(join(root,'../local.json'),'utf8')).replace(/^\uFEFF/,''))
 if(basename(emulator).toLowerCase()!=='pcsx-redux.exe')throw Error('Expected Windows Redux launcher')
 const lab=join(root,'../temp','gte-runtime')
 await mkdir(lab,{recursive:true})
 const cwd=lab
 const src=dirname(emulator)
 await writeFile(join(cwd,'trace.jsonl'),'')
 for(const f of await readdir(src))if(/^(pcsx-redux\.(main|exe)|.+\.dll)$/i.test(f))await copyFile(join(src,f),join(cwd,f))
 await copyFile(join(root,cases?'gte-lab.lua':'gte-fixture.lua'),join(cwd,'fixture.lua'))
 await writeFile(join(cwd,'synthetic-only.flag'),'isolated')
 if(cases)await writeFile(join(cwd,'cases.lua'),'return {'+cases.map(a=>'{'+a.join(',')+'}').join(',')+'}')
 const child=spawn(join(cwd,basename(emulator)),['-no-ui','-debugger','-interpreter','-no-webserver','-dofile','fixture.lua','-run'],{cwd,windowsHide:true,stdio:'ignore'})
 const [code]=await once(child,'exit',{signal:AbortSignal.timeout(20000)})
 assert.equal(code,0)
 const trace=await readFile(join(cwd,'trace.jsonl'),'utf8')

 const sessions=join(root,'../sessions')
 await mkdir(sessions,{recursive:true})
 const dir=await mkdtemp(join(sessions,'gte-'))
 await writeFile(join(dir,'trace.jsonl'),trace)
 return {dir,trace}
}
async function run(){
 const {dir,trace}=await machine()
 const results=verify(trace)
 await writeFile(join(dir,'verified.json'),JSON.stringify(results,null,2))
 console.table(results)
 console.log(dir)
}
if(process.argv[1]===fileURLToPath(import.meta.url))run().catch(e=>{console.error(e);process.exitCode=1})
