// Keep changed packets and corroborated stationary pairs, never RAM snapshots.
export function selectEntityPackets(data,before,after){
 if(before.length!==after.length)throw Error('RAM lengths differ')
 const copies=new Map(),changed=new Set(),offsets=new Map()
 const screen=new Set(data.rows.map(r=>r[16])),packets=[]
 for(let i=1;i<after.length;i++){
  const op=after[i]>>>24
  if(op<32||op>=64)continue
  const n=op&8?4:3,stride=1+Number(!!(op&4))+Number(!!(op&16))
  const len=n*stride+Number(!(op&16))
  if(after[i-1]>>>24!==len||i+len>after.length)continue
  const indices=Array.from({length:n},(_,j)=>i+1+j*stride)
  const moved=indices.some(k=>before[k]!==after[k])
  const xy=indices.map(k=>after[k])
  if(!xy.every(k=>screen.has(k)))continue
  const packet={op,xy}
  if(op&4){
   packet.uv=indices.map(k=>after[k+1]&65535)
   packet.clut=(after[indices[0]+1]>>>16)&0x7fff
   packet.page=(after[indices[1]+1]>>>16)&0x1ff
  }
  if(moved)packets.push(packet)
  if(!packet.uv||new Set(xy).size!==n)continue
  const shape=xy.join(',')
  if(moved){changed.add(shape);continue}
  // Both buffers must agree on geometry, UVs, texture page and palette.
  const key=JSON.stringify(packet)
  if(!copies.has(shape))copies.set(shape,{packet,key,first:i,end:i+len,count:0})
  const entry=copies.get(shape)
  entry.count++
  if(entry.key!==key)entry.conflict=true
  if(entry.count===2&&i-1>=entry.end)entry.delta=i-entry.first
 }
 // Infer buffer spacing from independent polygons in this sample.
 for(const {count,conflict,delta} of copies.values()){
  if(count===2&&!conflict&&delta)offsets.set(delta,(offsets.get(delta)??0)+1)
 }
 const supported=[...offsets].filter(([,votes])=>votes>=3)
 if(supported.length===1){
  for(const [shape,e] of copies){
   if(e.count===2&&!e.conflict&&!changed.has(shape)&&e.delta===supported[0][0])
    packets.push({...e.packet,evidence:'stationary-pair'})
  }
 }
 return packets
}
