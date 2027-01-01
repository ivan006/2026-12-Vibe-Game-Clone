// Instrument the development server only. The game on disk stays unchanged.
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {mkdir,mkdtemp,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const root=fileURLToPath(new URL('../../game/',import.meta.url))
const requireGame=createRequire(join(root,'package.json'))
const {chromium}=requireGame('playwright-core')
const {createServer}=await import(new URL('../../game/node_modules/vite/dist/node/index.js',import.meta.url))
const base=fileURLToPath(new URL('../sessions/',import.meta.url))
await mkdir(base,{recursive:true})
const dir=await mkdtemp(join(base,'browser-'))
console.log(dir)
const hook=`
import {Vector3,Matrix} from '@babylonjs/core/Maths/math.vector'
scaleRunner(follow.scale)
const pos=player.position
window.ready=scene.whenReadyAsync()
window.advance=(end,sign,fixed)=>{
 for(let t=window.current||0;t<end;t++){
  const code=sign===1?'KeyD':'KeyA'
  if(t===0||t===14)window.dispatchEvent(new KeyboardEvent(t===0?'keydown':'keyup',{code}))
  tick(1/60)
  if(!fixed)updateCamera(pos,false,1/60,velocity)
 }
 window.current=end
 if(end===0)updateCamera(pos,false,1/60,velocity)
 updatePrompt()
 scene.render()
 const c=scene.activeCamera
 const project=(x,y,z)=>Vector3.Project(new Vector3(x,y,z),Matrix.Identity(),scene.getTransformMatrix(),c.viewport.toGlobal(engine.getRenderWidth(),engine.getRenderHeight()))
 const feet=project(pos.x,pos.y,pos.z)
 const head=project(pos.x,pos.y+2.25*player.scaling.y,pos.z)
 return {end,x:pos.x,camera:c.position.x,feet:[feet.x,feet.y],head:[head.x,head.y],anchor:project(0,0,-3).x}
}
`
const server=await createServer({root,server:{host:'127.0.0.1',port:4199},plugins:[{
 name:'trial',enforce:'pre',transform(code,id){
 if(id.endsWith('/main.ts')&&code.includes('engine.runRenderLoop'))return code.split('let acc =')[0]+hook
 }}]})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 for(const mode of ['right','left','fixed']){
 const page=await browser.newPage({viewport:{width:800,height:600}})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(server.resolvedUrls.local[0])
 await page.waitForFunction(()=>!!window.advance)
 await page.evaluate(()=>window.ready)
 const rows=[]
 for(let i=0;i<=30;i++){
 const end=Math.round(i*2*60/50)
 const row=await page.evaluate(args=>window.advance(...args),[end,mode==='left'?-1:1,mode==='fixed'])
 const file=mode+'-'+i+'.png'
 if(i===0)await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:join(dir,file)})
 rows.push({...row,file})
 }
 await writeFile(join(dir,mode+'.json'),JSON.stringify(rows))
 await page.close()
 console.log(mode,rows.at(-1))
 }
}finally{await browser?.close();await server.close()}
