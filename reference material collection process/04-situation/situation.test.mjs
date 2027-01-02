import test from 'node:test'
import assert from 'node:assert/strict'
import {situation} from './situation.mjs'
const first={name:'a.obj',obj:'v 0 0 0\nv 1 0 0\nv 0 1 0\nf 1 2 3'}
test('situation preserves shared coordinates, isolates indices and retains source names',()=>{
 const obj=situation([first,{name:'b.obj',obj:'v 0 0 0\nv 1 0 0\nl -2 -1\np 2'}])
 assert.match(obj,/o a\n/)
 assert.match(obj,/observations\/b.obj/)
 assert.match(obj,/l 4 5\np 5/)
 assert.equal(obj.match(/^v 0 0 0 /gm).length,2)
})
test('reject duplicate observations and cross-object references',()=>{
 assert.throws(()=>situation([first,first]),/repeated/)
 assert.throws(()=>situation([first,{name:'b.obj',obj:'v 0 0 0\nl 1 2'}]),/index/)
})

test('UV offsets are independent of vertex offsets',()=>{
 const obj=first.obj.replace('f 1 2 3','vt 0 1\nvt 1 0\nf 1/1 2/2 3/-1')
 const merged=situation([first,{name:'b.obj',obj},{name:'c.obj',obj}])
 assert.ok(merged.includes('f 4/1 5/2 6/2'))
 assert.ok(merged.includes('f 7/3 8/4 9/4'))
 assert.throws(()=>situation([first,{name:'b.obj',obj:obj.replace('3/-1','3/3')}]),/index/)
})
