import {test} from 'node:test'
import assert from 'node:assert/strict'
import {collect} from '../02-scout/collect.mjs'
import {terrainPC} from '../02-scout/terrain.mjs'
import {toOBJ,interpret} from '../03-understand/observe.mjs'

const row=(x,z)=>[terrainPC,x*512,-256,z*512,4096,0,4096,0,4096,0,0,100,0,0,100,100+z*512,x+2*z+1]
const points=[row(0,0),row(1,0),row(0,1),row(1,1)]
test('curate raw values, round trip through JSON, interpret only measured centres',()=>{
  const data=collect('terrain',[{points:[...points.slice(0,3),[42,...points[0].slice(1)]],extra:'discard'}])
  assert.deepEqual(data.rows,points.slice(0,3))
  assert.equal(data.extra,undefined)
  assert.equal(interpret(data).stats.grid.match,false)
  const obj=toOBJ(JSON.parse(JSON.stringify(data)))
  assert.equal(obj.match(/^v /gm).length,15)
  assert.equal(obj.match(/^f /gm).length,15)
  // The first vertex of each pyramid is its tip, on the measured point.
  const tips=obj.split('\n').filter(l=>l.startsWith('v ')).filter((_,i)=>i%5===0).map(l=>l.split(' ').slice(1,4).map(Number))
  assert.deepEqual(tips,data.rows.map(([,x,y,z])=>[x,0-y,0-z]))
  assert.match(obj,/g H256/)
})
test('stage 3 stores selected screen words, not RAM or interpreted coordinates',()=>{
  const before=new Int32Array(14),after=before.slice()
  after[0]=12<<24;after[1]=0x3c<<24
  for(let i=0;i<4;i++)after[2+3*i]=i+1
  const data=collect('terrain',[{points}],before,after)
  assert.deepEqual(data.packets,[{xy:[1,2,3,4],op:60,tag:12}])
  assert.equal(interpret(data).stats.diagonals.planarQuads,1)
})
test('projection and motion produce marker observations',()=>{
  assert.match(toOBJ(collect('projection',[{points}])),/g T1/)
  const samples=[0,-114,-135].map(x=>({points:[[x,0,0]]}))
  assert.match(toOBJ(collect('motion',samples)),/g shared_shift/)
  assert.throws(()=>toOBJ(collect('terrain',[{points:[]}])),/No measured/)
})
