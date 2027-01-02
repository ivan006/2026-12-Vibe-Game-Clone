import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,basename} from 'node:path'
import {fileURLToPath} from 'node:url'

function localIndex(value,count){
  const id=+value<0?count+1+Number(value):Number(value)
  if(!Number.isInteger(id)||id<1||id>count)throw Error('Invalid source index')
  return id
}

// One shared coordinate frame. No auto-scaling, warping or welding across observations.
export function situation(sources) {
  if(sources.length<2)throw Error('A situation needs at least two observations')
  const lines=['# Situation | collection of observations in terrain space X,-Y,-Z',
    '# Composite across trials. Motion lines compare states, not trajectories.']
  let offset=0,uvOffset=0
  const seen=new Set()
  for(const {name,obj} of sources){
    if(seen.has(name)||!/^[-\w.]+\.obj$/.test(name))throw Error('Invalid or repeated source name')
    seen.add(name)
    const label=name.slice(0,-4)
    lines.push('# Source: 03-understand/observations/'+name,'o '+label,'g '+label,'s off')
    let count=0,uvCount=0,primitives=0
    for(const line of obj.split(/\r?\n/)){
      const [op,...args]=line.split('#')[0].trim().split(/\s+/)
      if(!op||op==='s'||op==='usemtl'||op==='mtllib')continue
      if(op==='g'||op==='o'){lines.push('g '+label+'__'+args.join('_'));continue}
      if(op==='vt'){
        if(args.length!==2||!args.every(x=>Number.isFinite(+x)))throw Error('Invalid UV')
        uvCount++
        lines.push('vt '+args.join(' '));continue
      }
      if(op==='v'){
        if(![3,6].includes(args.length)||!args.every(x=>Number.isFinite(+x)))throw Error('Invalid vertex')
        count++
        if(args.length===3){
          const height=Number(args[1])
          args.push(...(name.includes('OA-013')?['1','0.76','0.19']:height>=1536?['0.96','0.70','0.39']:height>0?['0.38','0.74','0.63']:['0.22','0.51','0.49']))
        }
        lines.push('v '+args.join(' '));continue
      }
      if(!['p','l','f'].includes(op))throw Error('Unsupported OBJ directive '+op)
      const ids=args.map(x=>{
        const fields=x.split('/')
        if(fields.length>2||(fields.length===2&&op!=='f'))throw Error('Unsupported source index')
        const vertex=offset+localIndex(fields[0],count)
        return fields.length===1?vertex:vertex+'/'+(uvOffset+localIndex(fields[1],uvCount))
      })
      if(ids.length<({p:1,l:2,f:3})[op])throw Error('Incomplete primitive')
      lines.push(op+' '+ids.join(' '));primitives++
    }
    if(!primitives)throw Error('Empty observation')
    offset+=count
    uvOffset+=uvCount
  }
  return lines.join('\n')+'\n'
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [id,...names]=process.argv.slice(2)
 const flag=names.indexOf('--screenshot')
 let png
 if(flag!==-1){
   if(flag!==names.length-2)throw Error('End with --screenshot path.png')
   png=readFileSync(names[flag+1])
   if(png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Expected a PNG screenshot')
   names.splice(flag)
 }
 if(!/^[\w-]+$/.test(id??''))throw Error('Use a plain situation ID')
 const sources=names.map(name=>{
   if(basename(name)!==name||!/^[-\w.]+\.obj$/.test(name))throw Error('Supply filenames in 03-understand/observations/')
   return {name,obj:readFileSync(new URL('../03-understand/observations/'+name,import.meta.url),'utf8')}
 })
 const output=situation(sources)
 const dir=new URL('../04-situation/situations/',import.meta.url)
 mkdirSync(dir,{recursive:true})
 const image=new URL(id+'.png',dir)
 if(png&&existsSync(image))throw Error('Screenshot already exists')
 writeFileSync(new URL(id+'.obj',dir),output,{flag:'wx'})
 if(png)writeFileSync(image,png,{flag:'wx'})
}
