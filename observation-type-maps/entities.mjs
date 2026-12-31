import {terrainPC} from './terrain.mjs'
import {selectProjection} from './projection.mjs'

// OA-009: repeated model inputs. A single site cannot cover all rendering paths.
export const modelPC=0x800b0360
export function selectEntities(frame,pc=modelPC) {
  const {rows}=selectProjection(frame)
  const transforms=new Set(rows.filter(r=>r[0]===terrainPC).map(r=>r.slice(4,12).join()))
  if(transforms.size!==1) throw Error('Expected one terrain reference transform')
  const reference=rows.find(r=>r[0]===terrainPC).slice(4,12)
  return {type:'entities',pc,reference,rows:rows.filter(r=>r[0]===pc)}
}
