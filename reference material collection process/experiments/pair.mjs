import {mkdir,mkdtemp,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {PNG} from 'pngjs'
import {api,main} from '../01-run-world/client.mjs'
import {capture,plan} from './observer.mjs'
import {compare} from './analysis.mjs'

export async function paired(args,run,request=api,command=main){
 const steps=plan(args)
 const idle=[args[0],...args.slice(1).map(x=>'NONE:'+x.split(':')[1])]
 async function action(body){
  if((await command(['status'])).running!==false||(await command(['regs'])).left)
   throw Error('Trial needs an idle paused emulator')
  if(!(await request('lua/trial',body)).ok)throw Error('Trial failed: '+body)
 }
 await action('capture')
 try{
  await run('idle',idle)
  await action('reset')
  await run('input',args)
 }finally{await action('finish')}
 return steps.length
}

export async function analyse(root){
 async function load(name){
  const dir=join(root,name)
  const {frames}=JSON.parse(await readFile(join(dir,'session.json'),'utf8'))
  return {frames,image:async i=>PNG.sync.read(await readFile(join(dir,frames[i].file)))}
 }
 const a=await load('idle'),b=await load('input')
 if(!a.frames.length||a.frames.length!==b.frames.length)throw Error('Incomplete pair')
 const rows=[]
 let prev
 for(const [i,f] of b.frames.entries()){
  const g=a.frames[i]
  if(f.offset!==g.offset||i&&g.key!=='NONE')throw Error('Unmatched control')
  const left=await a.image(i),right=await b.image(i)
  if(!i&&(f.pc!==g.pc||JSON.stringify(f.gpr)!==JSON.stringify(g.gpr)||!left.data.equals(right.data)))
   throw Error('Different starting images or CPU registers')
  const diff=compare(left,right)
  if(diff.state==='resolution changed')throw Error('Resolution mismatch')
  const motion=prev?compare(prev,right):{}
  rows.push({vsync:f.offset,key:f.key,differencePct:diff.changed,relativeX:diff.dx,relativeY:diff.dy,
   motion:motion.state,dx:motion.dx,dy:motion.dy})
  prev=right
 }
 const result={firstVisibleDifference:rows.find(r=>r.differencePct>0)?.vsync??null,rows}
 await writeFile(join(root,'comparison.json'),JSON.stringify(result,null,2))
 return result
}

async function cli(args){
 if(args[0]==='finish'){
  if((await main(['status'])).running!==false)throw Error('Pause first')
  return console.log(await api('lua/trial','finish'))
 }
 plan(args)
 const base=fileURLToPath(new URL('../sessions/',import.meta.url))
 await mkdir(base,{recursive:true})
 const root=await mkdtemp(join(base,'pair-'))
 console.log(root)
 await paired(args,async(name,phases)=>{
  const dir=join(root,name)
  await mkdir(dir)
  await capture(phases,dir)
 })
 const result=await analyse(root)
 console.table(result.rows)
 console.log('First sampled difference (VSync)',result.firstVisibleDifference)
}
if(process.argv[1]===fileURLToPath(import.meta.url))cli(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
