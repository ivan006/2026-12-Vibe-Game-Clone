// Stage 2. Keep the recorded words. No elevation, spacing or connectivity assumptions.
export const terrainPC = 0x800af6d8

export function selectTerrain(frame, pc=terrainPC) {
  const {points,errors}=frame.data ?? frame
  if (errors) throw Error('Probe errors in capture')
  const rows=(points ?? frame.rows).filter(r=>r[0]===pc)
  if (rows.some(r=>r.length!==17 || !r.every(Number.isInteger))) throw Error('Invalid GTE row')
  return {type:'terrain',pc,rows}
}

// Select changed DMA candidates without saving RAM or assigning them to grid cells.
export function selectPackets(rows,before,after) {
  if (!(before instanceof Int32Array && after instanceof Int32Array) || before.length!==after.length)
    throw Error('Expected matching RAM word arrays')
  const screen=new Set(rows.map(r=>r[16]))
  const packets=[]
  for(let i=1;i<after.length;i++) {
    const op=after[i]>>>24, n=op===0x34?3:op===0x3c?4:0
    if (!n || after[i-1]>>>24!==3*n || i+3*n>after.length) continue
    const indices=Array.from({length:n},(_,j)=>i+1+j*3)
    if (!indices.some(k=>before[k]!==after[k])) continue
    const xy=indices.map(k=>after[k])
    if (xy.every(word=>screen.has(word))) packets.push({op,tag:after[i-1]>>>24,xy})
  }
  return packets
}
