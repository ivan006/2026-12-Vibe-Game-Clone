import {selectEntities} from '../02-interest/entities.mjs'
import {selectTerrain,selectPackets} from '../02-interest/terrain.mjs'
import {selectProjection} from '../02-interest/projection.mjs'
import {selectMotion} from '../02-interest/motion.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

export function collect(type,frames,before,after) {
  if(type==='motion' && frames.length===3) return selectMotion(...frames)
  if(frames.length!==1) throw Error('Expected one frame or three motion samples')
  if(type==='entities') return selectEntities(frames[0])
  if(type==='projection') return selectProjection(frames[0])
  if(type!=='terrain') throw Error('Expected terrain, projection, entities or motion')
  const data=selectTerrain(frames[0])
  if(before || after) data.packets=selectPackets(data.rows,before,after)
  return data
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [type,id,...files]=process.argv.slice(2)
  if(!/^[a-zA-Z0-9_-]+$/.test(id??'')) throw Error('Use a plain observation ID')
  const data=collect(type,files.map(f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''))))
  const dir=new URL('../03-information/data/'+id+'/',import.meta.url)
  mkdirSync(dir,{recursive:true})
  const target=new URL(type+'.json',dir)
  writeFileSync(target,JSON.stringify(data),{flag:'wx'})
  console.log(fileURLToPath(target))
}
