// OA-007. h contains changed packet candidates matched to one frame's grid.
export function diagonals({h,rows}, onCell) {
  const heights=new Map(rows.map(r=>[[r[1]/512,r[3]/512].join(),-r[2]]))
  const cells=new Map()
  const result={quads:0,planarQuads:0,pairs:0,bentPairs:0,equalHeight:0,shorter:0,lower:0,higher:0,unresolved:0,rejected:0}
  for (const {v,op,tag,changed} of h) {
    const n=v.length
    if (!changed || !((op===0x34&&n===3)||(op===0x3c&&n===4)) || tag!==3*n ||
        v.some(([x,z,y])=>heights.get([x,z].join())!==y)) { result.rejected++; continue }
    const x=Math.min(...v.map(p=>p[0])), z=Math.min(...v.map(p=>p[1]))
    if (v.some(([a,b])=>![0,1].includes(a-x)||![0,1].includes(b-z))) { result.rejected++; continue }
    const ids=v.map(([a,b])=>a-x+2*(b-z))
    if (new Set(ids).size!==n) { result.rejected++; continue }
    const key=[x,z].join()
    if (!cells.has(key)) cells.set(key,{x,z,corners:[0,1,2,3].map(i=>heights.get([x+i%2,z+(i>>1)].join())),faces:[]})
    cells.get(key).faces.push(ids)
  }
  for (const {x,z,corners,faces} of cells.values()) {
    const [a,b,c,d]=corners, planar=a+d===b+c
    if (faces.length===1 && faces[0].length===4 && faces[0][1]+faces[0][2]===3) {
      result.quads++; if (planar) {
        result.planarQuads++
        onCell?.({x,z,corners,faces:[[0,1,3,2]]})
      }
      continue
    }
    const shared=faces[0].filter(i=>faces[1]?.includes(i))
    if (faces.length!==2 || faces.some(f=>f.length!==3) || shared.length!==2 || shared[0]+shared[1]!==3) {
      result.unresolved++; continue
    }
    onCell?.({x,z,corners,faces})
    result.pairs++
    if (planar) continue
    result.bentPairs++
    const [p,q,r,s]=shared.includes(0)?[a,d,b,c]:[b,c,a,d]
    if (p===q) result.equalHeight++
    if (Math.abs(p-q)<Math.abs(r-s)) result.shorter++
    if (p+q<r+s) result.lower++
    if (p+q>r+s) result.higher++
  }
  return result
}
