// OA-006. The PC is a hint for this build. Verify the grid even at that PC.
import {terrainPC} from '../observation-type-maps/terrain.mjs'
export {terrainPC}
export function terrain(rows, pc=terrainPC, spacing=512) {
  const sites = new Map(), counts = {}, xs = new Set(), zs = new Set()
  for (const r of rows) {
    if (r[0] !== pc) continue
    if (r.length!==17 || !r.every(Number.isInteger)) throw Error('Invalid projection')
    const x=r[1], z=r[3], h=-r[2], key=[x,z].join()
    if (x%spacing || z%spacing) return {match:false,reason:'off lattice'}
    const transform=r.slice(4,12).join()
    if (sites.size && sites.values().next().value.transform!==transform) return {match:false,reason:'mixed transforms'}
    if (sites.has(key)) {
      if (sites.get(key).h!==h) return {match:false,reason:'conflicting heights'}
      continue
    }
    sites.set(key,{h,transform})
    xs.add(x); zs.add(z); counts[h]=(counts[h]??0)+1
  }
  const continuous = values => values.size>=2 && Math.max(...values)-Math.min(...values)===spacing*(values.size-1)
  if (!continuous(xs)||!continuous(zs)||sites.size!==xs.size*zs.size) return {match:false,reason:'missing or incomplete grid'}
  return {match:true,spacing,width:xs.size,depth:zs.size,samples:sites.size,heights:counts}
}
