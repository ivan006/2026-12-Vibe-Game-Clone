import {test} from 'node:test'
import assert from 'node:assert/strict'
import {surfaceOBJ} from './surface.mjs'
import {terrainPC} from '../02-scout/terrain.mjs'
const rows=[0,1,2,3].map(i=>[terrainPC,i%2*512,0,(i>>1)*512,...Array(12).fill(0),i+1])
const packet=(...xy)=>({xy,tag:xy.length*3,op:xy.length===3?52:60})
test('preserve planar quad perimeter and both possible triangle splits',()=>{
  const data={type:'terrain',rows}
  const run=(...packets)=>surfaceOBJ({...data,packets})
  assert.match(run(packet(1,2,3,4)),/f 1 2 3 4/)
  for(const pair of [[packet(1,2,3),packet(2,3,4)],[packet(1,2,4),packet(1,3,4)]]) {
    const obj=run(...pair)
    assert.equal(obj.match(/^v /gm).length,4)
    assert.equal(obj.match(/^f /gm).length,2)
    const vertices=obj.split('\n').filter(l=>l.startsWith('v ')).map(l=>l.split(' ').slice(1).map(Number))
    for(const face of obj.split('\n').filter(l=>l.startsWith('f '))){
      const [a,b,c]=face.split(' ').slice(1).map(i=>vertices[i-1])
      assert.ok((b[2]-a[2])*(c[0]-a[0])>(b[0]-a[0])*(c[2]-a[2]))
    }
  }
})
test('infer complete cells without draw evidence and leave incomplete cells open',()=>{
  for(const packets of [undefined,[],[packet(1,2,3)]]) {
    const obj=surfaceOBJ({rows,packets})
    assert.match(obj,/^g inferred_level$/m)
    assert.match(obj,/^f 1 2 3 4$/m)
  }
  assert.throws(()=>surfaceOBJ({rows:rows.slice(0,3)}),/No complete/)
  const bent=structuredClone(rows);bent[3][2]=-384
  assert.equal(surfaceOBJ({rows:bent}).match(/^f /gm).length,2)
  const twisted=structuredClone(bent);twisted[1][2]=-256
  assert.match(surfaceOBJ({rows:twisted}),/inferred_unconfirmed_/)
})
