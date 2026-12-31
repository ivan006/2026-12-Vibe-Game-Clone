// OA-004. Displacements are relative to idle, not incremental velocities.
export function motion(idle, at18, at54, onMatch) {
  const sets=[at18,at54].map(points=>new Set(points.map(p=>p.join())))
  const patterns=[[-114,-135],[21,0]]
  const counts={shared:0,different:0,unclassified:0}
  for (const [x,y,z] of idle) {
    const [a,b]=patterns.map(pair=>pair.every((dx,i)=>sets[i].has([x+dx,y,z].join())))
    const group=a===b?'unclassified':a?'shared':'different'
    counts[group]++
    onMatch?.(group,[x,y,z])
  }
  return counts
}
