import test from 'node:test'
import assert from 'node:assert/strict'
import {track,settled,median} from './measure.mjs'
function scene(shift){
 const width=320,height=200,data=Buffer.alloc(width*height*4)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const t=x-shift
  data[4*(y*width+x)+1]=(t*17+y*11+t*y*31+t*t*7)%251
 }
 return {width,height,data}
}
test('recovers signed horizontal displacement',()=>{
 const rows=track([scene(0),scene(5),scene(0)])
 assert.deepEqual(rows.map(r=>r.dx),[0,5,-5])
})
test('uncertain intervals are not zero',()=>{
 const f=scene(0);f.data.fill(0)
 assert.equal(track([f,f])[1].dx,null)
 assert.equal(median([]),null)
 assert.equal(settled([{dx:0},{dx:null},{dx:0}],0),null)
})
test('requires three settled intervals',()=>{
 assert.equal(settled([4,2,0,0,0].map(dx=>({dx})),0),2)
})
