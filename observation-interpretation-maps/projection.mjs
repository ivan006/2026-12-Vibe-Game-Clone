// OA-005. Each row is one projected vertex, not necessarily one instruction.
export function projectGroups(points, width = 640, height = 238) {
  const groups = new Map()
  let mismatches = 0, outside = 0
  for (const row of points) {
    if (row.length !== 17 || !row.every(Number.isInteger)) throw Error('Expected 17 integers per projection')
    const matrix = row.slice(4,9).flatMap(w => [w << 16 >> 16, w >> 16]).slice(0,9)
    const translation = row.slice(9,12)
    const xyz = translation.map((t,j) => t + Math.floor(
      row.slice(1,4).reduce((s,x,i) => s + x * matrix[3*j+i],0) / 4096))
    if (Math.max(0,Math.min(65535,xyz[2])) !== row[15]) { mismatches++; continue }
    const u = row[16] << 16 >> 16, v = row[16] >> 16
    if (u<0 || v<0 || u>=width || v>=height || xyz[2]<=0 || xyz[2]>=65535) { outside++; continue }
    const key = [...matrix,...translation].join()
    if (!groups.has(key)) groups.set(key,new Set())
    groups.get(key).add(xyz.join())
  }
  return {groups,mismatches,outside}
}

export function projection(points,width,height) {
  const {groups,mismatches,outside}=projectGroups(points,width,height)
  const sizes = Array.from(groups.values(),g=>g.size).sort((a,b)=>b-a)
  return {samples:points.length,mismatches,outside,distinct:sizes.reduce((a,b)=>a+b,0),sizes}
}
