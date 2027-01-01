import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,demo} from './terrain.mjs'
import {situation} from '../04-situation/situation.mjs'

test('combine two original hillsides without filling the missing cell',()=>{
  const [a,b]=demo()
  const mixed=situation([{name:'Actor.obj',obj:'v 0 99 0\nv 1 99 0\nv 0 99 1\nf 1 2 3'},{name:'Terrain.obj',obj:a.obj}])
  const {obj,stats}=combine({...a,obj:mixed},b)
  assert.deepEqual(stats,{sharedSites:27,firstOnly:39,sharedFaces:16,secondOnly:40,totalFaces:95})
  assert.equal(obj.match(/^f /gm).length,95)
  assert.doesNotMatch(obj,/^v \S+ 99 /m)
})
test('a repeat adds no new faces even with reversed winding',()=>{
  const [a]=demo()
  const b={...a,obj:a.obj.replace(/^f (.+)$/gm,(_,s)=>'f '+s.split(' ').reverse().join(' '))}
  assert.equal(combine(a,b).stats.secondOnly,0)
})
test('a disagreement blocks export',()=>{
  const [a,b]=demo()
  assert.throws(()=>combine(a,{...b,obj:b.obj.replace('v 5 0 0','v 5 1 0')}),/Height conflict/)
})
test('reject an absent object or unverified alignment',()=>{
  const [a,b]=demo()
  assert.throws(()=>combine(a,{...b,name:'Missing'}),/No terrain/)
  assert.throws(()=>combine(a,{...b,obj:b.obj.replace(/^v (\d+)/gm,(_,x)=>'v '+(+x+20))}),/No shared/)
})
