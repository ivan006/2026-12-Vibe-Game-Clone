import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from './compile.mjs'

test('worldviews preserve both legacy and separately numbered surface geometry and UVs',()=>{
 const obj=['o OA-001_Terrain-surface','v 0 0 0','v 1 0 0','v 0 0 1','f 1 2 3',
   'o OA-001_Entity-surfaces','v 1 2 3','v 3 4 5','v 5 6 7','vt 0 0','vt 1 1','f 4/2 5/1 6/2'].join('\n')
 const result=compile([{id:'SC-001',obj},{id:'SC-002',obj:obj.replace('001_Entity','003_Entity')}])
 assert.equal(result.stats.entitySurfaceFaces,2)
 assert.ok(result.obj.includes('o SC-002_OA-003_Entity-surfaces'))
 assert.deepEqual(result.obj.match(/^vt .*$/gm),['vt 1 1','vt 0 0','vt 1 1','vt 0 0'])
 assert.ok(result.obj.includes('f 4/1 5/2 6/1'))
 assert.ok(result.obj.includes('f 7/3 8/4 9/3'))
})

