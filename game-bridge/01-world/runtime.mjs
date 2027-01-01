import {selectTerrain,selectPackets} from '../02-interest/terrain.mjs'
import {selectProjection} from '../02-interest/projection.mjs'
// Read-only adapter. Caller controls frame boundaries and any emulator inputs.
import {terrain} from '../04-understanding/terrain.mjs'
import {diagonals} from '../04-understanding/diagonals.mjs'
import {projection} from '../04-understanding/projection.mjs'

export async function snapshotRAM() {
  const response=await fetch('http://127.0.0.1:'+(Number(process.env.REDUX_PORT)||8080)+'/api/v1/cpu/ram/raw',
    {redirect:'error',signal:AbortSignal.timeout(3000)})
  if (!response.ok) throw Error('Redux RAM unavailable')
  const bytes=await response.arrayBuffer()
  if (bytes.byteLength!==2097152) throw Error('Expected 2 MiB RAM')
  return new Int32Array(bytes)
}

// Match changed, single-polygon DMA packets by exact packed screen coordinates.
// This is evidence of packet preparation, not proof of display or visibility.
export function packets(rows,before,after) {
  return matchPackets(rows,selectPackets(rows,before,after))
}

export function matchPackets(rows,candidates) {
  const byScreen=new Map(), h=[]
  for(const r of rows) {
    const key=r[16], p=[r[1]/512,r[3]/512,-r[2]]
    if (!byScreen.has(key)) byScreen.set(key,p)
    else if (String(byScreen.get(key))!==String(p)) byScreen.set(key,null)
  }
  for(const {op,tag,xy} of candidates) {
    const v=xy.map(word=>byScreen.get(word))
    if (v.every(Boolean)) h.push({op,v,tag,changed:true})
  }
  return h
}

export function interpretFrame({points,errors},before,after) {
  if (errors) throw Error('Probe errors in capture')
  const {rows}=selectTerrain({points})
  const projected=projection(selectProjection({points}).rows), grid=terrain(rows)
  const result={projected,grid}
  if (grid.match && !projected.mismatches && before && after) {
    result.diagonals=diagonals({rows,h:packets(rows,before,after)})
  }
  return result
}
