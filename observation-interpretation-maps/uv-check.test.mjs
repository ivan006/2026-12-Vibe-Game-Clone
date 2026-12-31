import test from 'node:test'
import assert from 'node:assert/strict'
import {selectEntityPackets} from '../observation-type-maps/entity-packets.mjs'
import {evaluate} from './uv-check.mjs'

test('preserve ordered UV, page and palette without other RAM',()=>{
 const a=new Int32Array(10),b=a.slice()
 b[0]=9<<24;b[1]=0x34<<24
 for(let i=0;i<3;i++){b[2+3*i]=i+1;b[3+3*i]=((i+6)<<16)+20+i}
 const rows=[1,2,3].map(x=>[...Array(16).fill(0),x])
 assert.deepEqual(selectEntityPackets({rows},a,b),[{op:52,xy:[1,2,3],uv:[20,21,22],clut:6,page:7}])
})
test('withhold trial and detect texture reuse, conflicts and abstentions',()=>{
 const frame=(x=1)=>({data:{rows:[x,2,3].map((n,i)=>[0,n,...Array(14).fill(0),i+1])},packets:[{op:52,xy:[1,2,3],uv:[10,20,30],clut:1,page:1}]})
 assert.equal(evaluate([frame()],frame(4)).wrong,1)
 assert.equal(evaluate([frame(),frame(4)],frame()).attempted,0)
 const ambiguous=frame()
 ambiguous.data.rows.push([0,9,...Array(14).fill(0),1])
 assert.equal(evaluate([frame()],ambiguous).narrowed,1)
 ambiguous.packets[0].page=7
 assert.equal(evaluate([frame()],ambiguous).narrowed,0)
})
