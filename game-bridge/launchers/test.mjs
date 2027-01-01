import assert from 'node:assert/strict'
process.env.REDUX_PORT='8080'
let q=['execution-flow','lua/probe','lua/probe','lua/probe','execution-flow']
global.fetch=async (url,opt)=>{
 const i=5-q.length
 assert.equal(url,'http://127.0.0.1:8080/api/v1/'+q.shift())
 assert.equal(opt.body,i===2?'DOWN 2':undefined)
 return Response.json(i===0||i===4?{running:false}:{tick:i===3?12:10,left:i===2?2:0,pc:123,gpr:Array(34).fill(0)})
}
process.argv=['node','redux','press','down','2']
await import('./redux.mjs')
process.on('beforeExit',()=>assert.equal(q.length,0))

