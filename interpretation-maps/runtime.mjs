// Read-only adapter. Caller controls frame boundaries and any emulator inputs.
import {terrain,terrainPC} from './terrain.mjs'
import {diagonals} from './diagonals.mjs'
import {projection} from './projection.mjs'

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
  const byScreen=new Map(), h=[]
  for(const r of rows) {
    const key=r[16], p=[r[1]/512,r[3]/512,-r[2]]
    if (!byScreen.has(key)) byScreen.set(key,p)
    else if (String(byScreen.get(key))!==String(p)) byScreen.set(key,null)
  }
  for(let i=1;i<after.length;i++) {
    const op=after[i]>>>24, n=op===0x34?3:op===0x3c?4:0
    if (!n || after[i-1]>>>24!==3*n || i+3*n>after.length) continue
    const indices=Array.from({length:n},(_,j)=>i+1+j*3)
    if (!indices.some(k=>before[k]!==after[k])) continue
    const v=indices.map(k=>byScreen.get(after[k]))
    if (v.every(Boolean)) h.push({op,v,tag:3*n,changed:true})
  }
  return h
}

export function interpretFrame({points,errors},before,after) {
  if (errors) throw Error('Probe errors in capture')
  const projected=projection(points), grid=terrain(points)
  const result={projected,grid}
  if (grid.match && !projected.mismatches && before && after) {
    const rows=points.filter(r=>r[0]===terrainPC)
    result.diagonals=diagonals({rows,h:packets(rows,before,after)})
  }
  return result
}
