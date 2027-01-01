import {PNG} from 'pngjs'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {join} from 'node:path'
import {track,median} from './measure.mjs'
const [browser,right,left,output]=process.argv.slice(2)
if(!output)throw Error('Expected browser directory, Right pair, Left pair, output HTML')
const json=f=>JSON.parse(read(f,'utf8'))
const payload={}
for(const mode of ['right','left','fixed']){
 const state=json(join(browser,mode+'.json'))
 const dir=mode==='left'?left:right
 const trial=json(join(dir,'input','session.json'))
 if(trial.args.join(' ')!=='2 '+(mode==='left'?'LEFT':'RIGHT')+':12 NONE:48'||state.length!==31||trial.frames.length!==31)throw Error('Unexpected trial timing')
 function series(paths){
  const frames=paths.map(p=>PNG.sync.read(read(p)))
  return track(frames).map((r,i)=>({...r,image:[0,3,6,10,12,20,30].includes(i)?read(paths[i]).toString('base64'):null}))
 }
 const game=series(state.map(r=>join(browser,r.file)))
 const ref=series(trial.frames.map(r=>join(dir,'input',r.file)))
 const err=game.slice(1).flatMap((r,i)=>r.dx===null?[]:[Math.abs(r.dx-(state[i+1].anchor-state[i].anchor))])
 console.log(mode,'valid',err.length,'median horizontal error',median(err),'max',Math.max(...err))
 for(const arr of [ref,game])console.log(arr.map(r=>r.dx??'?').join(','))
 payload[mode]={state,game,ref}
}
const template=read(new URL('./views.html',import.meta.url),'utf8')
write(output,template.replace('/*DATA*/',()=>JSON.stringify(payload)))
