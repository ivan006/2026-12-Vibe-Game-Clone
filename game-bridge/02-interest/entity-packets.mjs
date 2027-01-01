// Only retain changed candidate polygon coordinates, never the RAM snapshots.
export function selectEntityPackets(data,before,after){
 if(before.length!==after.length)throw Error('RAM lengths differ')
 const screen=new Set(data.rows.map(r=>r[16])),packets=[]
 for(let i=1;i<after.length;i++){
  const op=after[i]>>>24
  if(op<32||op>=64)continue
  const n=op&8?4:3,stride=1+Number(!!(op&4))+Number(!!(op&16))
  const len=n*stride+Number(!(op&16))
  if(after[i-1]>>>24!==len||i+len>after.length)continue
  const indices=Array.from({length:n},(_,j)=>i+1+j*stride)
  if(!indices.some(k=>before[k]!==after[k]))continue
  const xy=indices.map(k=>after[k])
  if(!xy.every(k=>screen.has(k)))continue
  const packet={op,xy}
  if(op&4){
   packet.uv=indices.map(k=>after[k+1]&65535)
   packet.clut=(after[indices[0]+1]>>>16)&0x7fff
   packet.page=(after[indices[1]+1]>>>16)&0x1ff
  }
  packets.push(packet)
 }
 return packets
}
