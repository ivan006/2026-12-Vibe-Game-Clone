import {selectTerrain} from '../02-scout/terrain.mjs'
import {matchPackets} from '../01-run-world/runtime.mjs'
import {diagonals} from './diagonals.mjs'

// Diagnostic coverage of a single capture. Never bridge a gap between draws.
export function surfaceOBJ(input) {
  if(input.type && input.type!=='terrain') throw Error('Expected terrain data')
  const {rows}=selectTerrain(input,input.pc)
  const h=input.packets ? matchPackets(rows,input.packets) : input.h ?? []
  if(!Array.isArray(h)) throw Error('Surface needs matched draw evidence. Use marker mode for points alone.')
  const heights=new Map()
  for(const r of rows) {
    const site=[r[1],r[3]].join()
    if(r[1]%512 || r[3]%512 || (heights.has(site)&&heights.get(site)!==r[2]))
      throw Error('Inconsistent grid in capture')
    heights.set(site,r[2])
  }
  const vertices=new Map(),groups=new Map()
  function vertex(p) {
    const key=p.join(' ')
    if(!vertices.has(key)) vertices.set(key,vertices.size+1)
    return vertices.get(key)
  }
  const drawn=new Set()
  function cell({x,z,corners,faces},prefix='') {
    for(const ids of faces) {
      const points=ids.map(i=>[(x+i%2)*512,corners[i],-(z+(i>>1))*512])
      const [a,b,c]=points
      const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
      if(!up) throw Error('Degenerate face')
      if(up<0) points.reverse()
      const rise=Math.max(...points.map(p=>p[1]))-Math.min(...points.map(p=>p[1]))
      const group=prefix+(rise===0?'level':rise<=512?'rise_up_to_512':'rise_over_512')
      if(!groups.has(group)) groups.set(group,[])
      groups.get(group).push('f '+points.map(vertex).join(' '))
    }
  }
  const stats=diagonals({rows,h},c=>{drawn.add(c.x+','+c.z);cell(c)})
  // Infer the other complete cells. A cell missing any corner stays open.
  // Bent cells split along the equal-height diagonal, as drawn in OA-007.
  stats.inferred=0
  stats.unconfirmedSplits=0
  for(const key of heights.keys()) {
    const [x,z]=key.split(',').map(n=>Number(n)/512)
    if(drawn.has(x+','+z)) continue
    const corners=[0,1,2,3].map(i=>-heights.get([(x+i%2)*512,(z+(i>>1))*512].join()))
    if(!corners.every(Number.isFinite)) continue
    const [a,b,c,d]=corners, first=Math.abs(a-d), second=Math.abs(b-c)
    const planar=a+d===b+c
    const faces=planar?[[0,1,3,2]]:first<=second?[[0,1,3],[0,3,2]]:[[0,1,2],[1,3,2]]
    // OA-007 only covers splits where the chosen corners are level.
    const unsure=!planar&&(Math.min(first,second)!==0||first===second)
    if(unsure) stats.unconfirmedSplits++
    stats.inferred++
    cell({x,z,corners,faces},unsure?'inferred_unconfirmed_':'inferred_')
  }
  if(!vertices.size) throw Error('No complete supported cells')
  const out=['# Partial terrain observation | X,-Y,-Z | 512 unit grid',
    '# Groups describe vertical range per face. No walkability inferred.',
    '# '+JSON.stringify(stats), ...Array.from(vertices.keys(),v=>'v '+v),'s off']
  for(const [name,faces] of groups) out.push('g '+name,...faces)
  return out.join('\n')+'\n'
}
