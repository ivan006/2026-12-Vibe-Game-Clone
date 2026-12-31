import test from 'node:test'
import assert from 'node:assert/strict'
import {worldview} from './worldview.mjs'
const first={name:'a.obj',obj:'v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3'}
test('worldview preserves shared coordinates, isolates indices and retains source names',()=>{
 const obj=worldview([first,{name:'b.obj',obj:'v 0 0 0\nv 1 0 0\nl -2 -1\np 2'}])
 assert.match(obj,/o a\n/)
 assert.match(obj,/observations\/b.obj/)
 assert.match(obj,/l 4 5\np 5/)
 assert.equal(obj.match(/^v 0 0 0 /gm).length,2)
})
test('reject duplicate observations and cross-object references',()=>{
 assert.throws(()=>worldview([first,first]),/repeated/)
 assert.throws(()=>worldview([first,{name:'b.obj',obj:'v 0 0 0\nl 1 2'}]),/index/)
})
