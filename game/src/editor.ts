import { draft, keepDraft, forgetDraft, colors, labels, names, levels, saveWorld, pixels, png, readWorld, World } from './world'
import { side } from './terrain'

export async function edit(slot:number, close:()=>void,preview:(world:World)=>void){
  document.body.insertAdjacentHTML('beforeend',`
  <main id="studio">
    <nav><strong>World editor</strong><button id="exit" title="Close editor (Esc)" aria-label="Close editor">×</button><div class="actions">
    <select id="slot" aria-label="World slot"></select>
    <button id="save">Save to disk</button><button id="play">Play · WASD</button></div><p id="note" role="status"></p></nav>
    <section><div id="layers"></div><article><div class="bar"><strong id="title"></strong><span id="coord">65 × 65</span></div>
      <canvas id="map" width="780" height="780" aria-label="Map painting grid"></canvas>
      <div class="bar"><button id="undo">Undo</button><button id="redo">Redo</button>
      <label><input id="grid" type="checkbox"> Grid</label><span>Right-click to sample</span></div>
    </article>
    <aside>
    <div id="swatches"></div>
    <label>Brush <input type="range" min="0" max="4" value="0" id="radius"> <output id="width">1 px</output></label>
    <hr><small>LAYER IMAGE</small>
    <a href="./ripple-basin.html" target="_blank" rel="noopener" style="display:inline-block;color:#81f0d6;margin-bottom:10px">Open Ripple Basin ↗</a>
    <div class="row"><button id="import">Import image</button><button id="export">Export PNG</button></div>
    <input type="file" hidden id="file" accept="image/png,image/jpeg,image/webp">
    <label><input id="match" type="checkbox"> Resize & match nearest colours</label>
    <button id="revert">Reload from disk</button>
    <small>LIVE RELIEF</small><canvas id="relief" width="520" height="264"></canvas>
    <p>Gold marks crates, white marks spawn and cyan marks the beacon. Trees appear on low land only. Drafts stay in this browser. Save to disk writes the three project PNGs.</p>
    </aside></section>
  </main>`)
  const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T
  const map=$<HTMLCanvasElement>('map'), ctx=map.getContext('2d')!
  const relief=$<HTMLCanvasElement>('relief').getContext('2d')!
  const select=$<HTMLSelectElement>('slot'), file=$<HTMLInputElement>('file')
  const note=(text:string)=>$('note').textContent=text
  const initial=draft(slot)
  let world=initial||await readWorld(slot), layer=0, ink=1, dirty=!!initial, radius=0, busy=false
  let frame=0,volatile=false
  function showWorld(){
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;preview(world)})
  }
  $('studio').addEventListener('flush-preview',()=>{
    if(frame){cancelAnimationFrame(frame);frame=0;preview(world)}
  })
  function changed(){
    dirty=true
    volatile=!keepDraft(slot,world)
    note(volatile?'Draft in memory only. Browser storage unavailable.':'World '+slot+' · Draft saved locally')
    showWorld()
    draw()
  }
  const undo:World[]=[], redo:World[]=[]
  function options(){
    select.replaceChildren()
    for(let i=1;i<=3;i++) select.add(new Option('World '+i,String(i)))
    select.value=String(slot)
  }
  options()
  function buttons(id:string,items:string[],active:number,action:(i:number)=>void){
    const box=$(id)
    box.replaceChildren()
    items.forEach((s,i)=>{
      const b=document.createElement('button')
      b.textContent=s
      b.setAttribute('aria-pressed',String(i===active))
      if(id==='swatches'){
        b.style.setProperty('--color',colors[layer][i])
        b.title=colors[layer][i]
      }
      b.onclick=()=>{if(!busy)action(i)}
      box.append(b)
    })
  }
  function palette(){
    buttons('layers',names,layer,i=>{layer=i;ink=1;palette();draw()})
    buttons('swatches',labels[layer],ink,i=>{ink=i;palette()})
    $('title').textContent=names[layer]+'  /  '+labels[layer][ink]+'  '+colors[layer][ink]
  }
  function draw(){
    const [land,plants,ground]=world
    ctx.clearRect(0,0,780,780)
    relief.clearRect(0,0,520,264)
    const grid=$<HTMLInputElement>('grid').checked
    land.forEach((v,k)=>{
      const x=k%side,y=Math.floor(k/side),h=levels[v]
      const base=ground[k]&&v>0&&v<6?colors[2][ground[k]]:colors[0][v]
      ctx.fillStyle=layer===0?colors[0][v]:base
      ctx.fillRect(x*12,y*12,12,12)
      if(grid){ctx.fillStyle='#10273744';ctx.fillRect(x*12,y*12,12,1);ctx.fillRect(x*12,y*12,1,12)}
      const a=256+(x-y)*3.9,b=48+(x+y)*1.56-h*14
      relief.fillStyle='#564935'
      relief.fillRect(a-4,b,8,Math.max(4,h*14+12))
      relief.fillStyle=base
      relief.fillRect(a-4,b,8,3.8)
      if(plants[k]){
        ctx.fillStyle=colors[1][plants[k]]
        ctx.strokeStyle='#122c32'
        ctx.beginPath();ctx.arc(x*12+6,y*12+6,plants[k]===1?3:5,0,Math.PI*2);ctx.fill();ctx.stroke()
      }
    })
    plants.forEach((v,k)=>{
      if(!v||!land[k]||land[k]>=6)return
      const x=k%side,y=Math.floor(k/side)
      relief.fillStyle=colors[1][v]
      relief.beginPath();relief.arc(256+(x-y)*3.9,44+(x+y)*1.56-levels[land[k]]*14,2+v,0,Math.PI*2);relief.fill();relief.stroke()
    })
    for(const [x,y,c] of [[32,38,'white'],[32,26,'cyan'],[22,32,'gold'],[42,32,'gold'],[38,16,'gold']] as const){
      ctx.strokeStyle='#11263c';ctx.fillStyle=c;ctx.fillRect(x*12,y*12,12,12);ctx.strokeRect(x*12,y*12,12,12)
    }
    $<HTMLButtonElement>('undo').disabled=!undo.length
    $<HTMLButtonElement>('redo').disabled=!redo.length
    $('save').textContent=dirty?'Save to disk •':'Save to disk'
  }
  function checkpoint(){
    undo.push(world.map(a=>a.slice()))
    if(undo.length>50)undo.shift()
    redo.length=0
    dirty=true
    note('Unsaved changes in World '+slot)
  }
  function historyStep(from:World[],to:World[]){
    if(!from.length||busy)return
    to.push(world);world=from.pop()!;changed()
  }
  $('undo').onclick=()=>historyStep(undo,redo)
  $('redo').onclick=()=>historyStep(redo,undo)
  $('grid').onchange=draw
  $('radius').oninput=e=>{radius=Number((e.target as HTMLInputElement).value);$('width').textContent=2*radius+1+' px'}
  let last:number[]|null=null
  function point(e:PointerEvent){
    const r=map.getBoundingClientRect()
    return [Math.floor((e.clientX-r.left)*side/r.width),Math.floor((e.clientY-r.top)*side/r.height)]
  }
  const inside=(n:number)=>n>=0&&n<side
  function stroke(e:PointerEvent){
    const [x,y]=point(e)
    if(!inside(x)||!inside(y))return
    $('coord').textContent=x+', '+y+'  ·  '+labels[layer][world[layer][y*side+x]]
    if(!last)return
    const [a,b]=last, steps=Math.max(1,Math.abs(x-a),Math.abs(y-b))
    for(let n=1;n<=steps;n++){
      const u=Math.round(a+(x-a)*n/steps),v=Math.round(b+(y-b)*n/steps)
      for(let i=u-radius;i<=u+radius;i++)for(let j=v-radius;j<=v+radius;j++)
        if(inside(i)&&inside(j))world[layer][j*side+i]=ink
    }
    last=[x,y];changed()
  }
  map.oncontextmenu=e=>e.preventDefault()
  map.onpointerdown=e=>{
    if(busy||!e.isPrimary)return
    const [x,y]=point(e)
    if(e.button===2){ink=world[layer][y*side+x];palette();return}
    map.setPointerCapture(e.pointerId);checkpoint();last=[x,y];stroke(e)
  }
  map.onpointermove=stroke
  map.onlostpointercapture=()=>{last=null}
  select.onchange=async()=>{
    const next=Number(select.value)
    if(busy){select.value=String(slot);return}
    busy=true
    try{
      const saved=draft(next)
      world=saved||await readWorld(next);slot=next;dirty=!!saved;undo.length=redo.length=0
      history.replaceState(null, "", "?edit&world="+slot)
      note('World '+slot+(dirty?' · Draft restored':' · Loaded from disk'));showWorld();draw()
    }catch(e){note(String(e))}finally{busy=false;options()}
  }
  $('import').onclick=()=>file.click()
  file.onchange=async()=>{
    const image=file.files?.[0]
    if(!image||busy)return
    const url=URL.createObjectURL(image)
    busy=true
    try{
      const data=await pixels(url,layer,$<HTMLInputElement>('match').checked)
      checkpoint();world[layer]=data;changed()
    }catch(e){note(String(e))}finally{busy=false;URL.revokeObjectURL(url);file.value=''}
  }
  $('export').onclick=()=>{
    const link=document.createElement('a')
    link.href=png(layer,world[layer]);link.download='world-'+slot+'-'+names[layer]+'.png';link.click()
  }
  async function save(){
    if(busy)return false
    
    try{
      busy=true;note('Saving World '+slot+'…')
      await saveWorld(slot,world)
      forgetDraft(slot);volatile=false;dirty=false;options();draw();note('World '+slot+' saved to project files.' + (world[1].filter(Boolean).length>256?' Dense foliage is thinned to 256 trees during play.':''));return true
    }catch(e){note('Save failed. '+String(e));return false}finally{busy=false}
  }
  $('save').onclick=save
  $('play').onclick=()=>{if(!busy)close()}
  $('exit').onclick=close
  $('revert').onclick=async()=>{
    if(busy || (dirty&&!confirm('Discard this draft and reload World '+slot+' from disk?')))return
    busy=true
    try{
      world=await readWorld(slot)
      forgetDraft(slot);dirty=false;volatile=false;undo.length=redo.length=0
      showWorld();draw();note('World '+slot+' · Loaded from disk')
    }catch(e){note(String(e))}finally{busy=false}
  }
  window.onbeforeunload=e=>{if(volatile){e.preventDefault();e.returnValue=true}}
  palette();draw();showWorld();note('World '+slot+(dirty?' · Draft restored':' · Loaded from disk'))
}
