import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
await mkdir('../reference material collection process/sessions/oa001',{recursive:true})
const s=await createServer({server:{host:'127.0.0.1',port:4197},plugins:[{name:'route',enforce:'pre',transform(code,id){
 if(id.endsWith('/main.ts'))return code.split('let acc =')[0]+ `
 scaleRunner(follow.scale)
 window.ready=scene.whenReadyAsync()
 window.advance=(n)=>{
  for(let i=0;i<n;i++){tick(1/60);updateCamera(player.position,false,1/60,velocity)}
  updatePrompt();scene.render()
  return [player.position.x,player.position.z,document.querySelector('#count').textContent]
 }`
}}]})
await s.listen()
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:960,height:600}})
 await page.goto(s.resolvedUrls.local[0]+'?watch=1')
 await page.waitForFunction(()=>!!window.advance)
 await page.evaluate(()=>window.ready)
 let last=0,result
 for(const frame of [150,1150,1170,1190,1230,1280,1330,1450,1900]){
 result=await page.evaluate(n=>window.advance(n),frame-last)
 console.log(frame,result)
 await page.screenshot({path:'../reference material collection process/sessions/oa001/demo-'+frame+'.png'})
 last=frame
 }
 if(result[2]!=='3/3')throw Error('Demo incomplete')
}finally{await b.close();await s.close()}
