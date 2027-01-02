import test from 'node:test'
import assert from 'node:assert/strict'
import {selectEntityPackets} from './entity-packets.mjs'

test('stationary UVs require consistent, distinct, matching buffer pairs',()=>{
 const ram=new Int32Array(200),rows=[]
 for(let j=0;j<5;j++){
  const x=j*3+1
  for(let k=x;k<x+3;k++){const r=[];r[16]=k;rows.push(r)}
  const packet=[7<<24,36<<24,x,11,x+1,12,x+2,13]
  ram.set(packet,j*10)
  if(j!==4)ram.set(packet,100+j*10)
 }
 const scan=()=>selectEntityPackets({rows},ram.slice(),ram)
 ram[133]++ // conflicting UV in one copy
 assert.equal(scan().length,3)
 assert.ok(scan().every(p=>p.evidence==='stationary-pair'))
 rows[0][16]=99 // only two valid pairs left
 assert.deepEqual(scan(),[])
})
