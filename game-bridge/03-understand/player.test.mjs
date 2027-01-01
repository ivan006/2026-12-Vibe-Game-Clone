import test from 'node:test'
import assert from 'node:assert/strict'
import {responsiveGroups} from './player.mjs'
const group=(signature,x)=>[{signature,centre:[x,0,0]}]
test('follows the input response through changed group order',()=>{
 const fixed=group('fixed',50)
 const hits=responsiveGroups([fixed,group('a',1)],[group('a',-4),fixed],[fixed,group('a',6)])
 assert.deepEqual(hits,[{groups:[2,1,2],parts:1,centre:[1,0,0],left:-5,right:5}])
})
test('ambiguous, missing and same-direction shifts are inconclusive',()=>{
 const a=group('a',0),l=group('a',-1),r=group('a',1)
 for(const left of [[],[l,l],[r]])assert.deepEqual(responsiveGroups([a],left,[r]),[])
})

import {followGroup} from './player.mjs'
const make=(xs,dx=0)=>xs.map((x,i)=>({signature:String(i),centre:[x+dx,0,0]}))
test('missing parts do not pull the anchor toward the visible side',()=>{
 const seed=make([1,2,3,10,14])
 const hit=followGroup(seed,[make([1,2,3],8)])
 assert.equal(hit.centre[0],14)
 assert.equal(hit.matched,3)
 assert.equal(followGroup(seed,[seed,seed]),null)
 assert.equal(followGroup(seed,[make([1,2])]),null)
})
test('ambiguous signatures and weak partial matches do not locate a buddy',()=>{
 const seed=make([1,2,3,4,5,6])
 assert.equal(followGroup(seed,[seed.slice(0,3)]),null)
 assert.equal(followGroup(seed,[[...seed.slice(0,4),seed[0]]]),null)
})

test('unique complete match wins over partial lookalike',()=>{
 const seed=make([1,2,3,4,5])
 assert.equal(followGroup(seed,[seed.slice(0,4),seed]).group,2)
})

import {locateSequence} from './player.mjs'
test('ordered shapes isolate a model from adjacent lookalikes',()=>{
 const seed=make([1,2,3,4]),other=make([1,2,3,4],100)
 other[0].signature='other'
 const found=locateSequence(seed,[...other,...seed,...other])
 assert.deepEqual(found,{first:4,matched:4,centre:[2.5,0,0]})
 assert.equal(locateSequence(seed,[...seed,...seed]),null)
 assert.equal(locateSequence(seed,other),null)
 assert.equal(locateSequence(seed,seed.slice(1)),null)
 assert.equal(locateSequence(seed,make([1,2,3,1000])),null)
 assert.equal(locateSequence(seed,seed.slice().reverse()),null)
})
