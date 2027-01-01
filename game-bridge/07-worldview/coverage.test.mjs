import test from 'node:test'
import assert from 'node:assert/strict'
import {audit} from './coverage.mjs'
import {demo} from './terrain.mjs'
const [a,b]=demo()
const sample=(id,patch=a,source=id)=>({id,obj:patch.obj.replace('o Terrain','o '+source+'_Terrain-surface')})
test('recognises reused terrain, independent repeats and new coverage',()=>{
  const rows=audit([sample('a'),sample('repeat',a,'a'),sample('same'),sample('b',b),{id:'markers',obj:'o Terrain'}])
  assert.deepEqual(rows.map(r=>r.status),['first sample','reused source','no new sites','extends coverage','no surface'])
  assert.equal(rows[3].faces,16)
  assert.equal(rows[3].newSites,45)
})
test('reports distance to nearest prior sample without merging',()=>{
  const shift=n=>({obj:a.obj.replace(/^v (\d+)/gm,(_,x)=>'v '+(+x+n))})
  const rows=audit([sample('a'),sample('b',shift(21)),sample('c',shift(30))])
  assert.equal(rows[2].nearest,'b')
  assert.equal(rows[2].gap,2)
  assert.equal(rows[2].status,'no common sites')
})
test('height disagreement cannot count as expansion',()=>{
  const rows=audit([sample('a'),sample('b',{obj:b.obj.replace('v 5 0 0','v 5 1 0')})])
  assert.equal(rows[1].status,'conflict')
})
