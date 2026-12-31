import test from 'node:test'
import assert from 'node:assert/strict'
import {rigidFit,connectivity} from './entity-study.mjs'
import {modelPC} from '../observation-type-maps/entities.mjs'

test('recover yaw and translation, flag nonrigid movement',()=>{
 const a=[[0,0,0],[1,2,0],[0,1,3]],b=a.map(([x,y,z])=>[8-z,y+2,x+6])
 assert.equal(rigidFit(a,b).degrees,90)
 assert.ok(rigidFit(a,b).max<1e-10)
 b[0][1]+=5
 assert.ok(rigidFit(a,b).max>3)
 assert.equal(rigidFit([],[]),null)
})
test('distinguish internal, cross-part, stale and ambiguous draw evidence',()=>{
 const row=(x,t)=>[modelPC,x,0,0,4096,0,4096,0,4096,t,0,256,0,0,256,256,x+t]
 const data={pc:modelPC,reference:row(0,0).slice(4,12),rows:[row(1,0),row(2,0),row(3,0),row(1,4)]}
 const before=new Int32Array(10),after=before.slice()
 after[0]=9<<24;after[1]=52<<24;after[2]=1;after[5]=2;after[8]=3
 assert.equal(connectivity(data,before,after).internal[0],1)
 assert.equal(connectivity(data,after,after).internal[0],0)
 after[8]=5
 assert.equal(connectivity(data,before,after).cross['1+2'],1)
 data.rows.push(row(5,0))
 assert.equal(connectivity(data,before,after).ambiguous,1)
})

import {audit} from './ambiguity.mjs'
test('screen collisions separate conditional evidence from unique matches',()=>{
 const row=(x,t)=>[modelPC,x,0,0,4096,0,4096,0,4096,t,0,256,0,0,256,256,x+t]
 const data={pc:modelPC,reference:row(0,0).slice(4,12),rows:[row(1,0),row(2,0),row(3,0),row(1,2)]}
 const r=audit(data,[{xy:[1,2,3]},{xy:[1,2,2]}])
 assert.equal(r.unique,0)
 assert.equal(r.uniqueWithinCommonPart,1)
 assert.equal(r.repeatedCorner,1)
 assert.equal(r.acrossParts,1)
})
