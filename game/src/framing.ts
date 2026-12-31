const original = { height: 10.5, distance: 15.5, targetHeight: .6, lookAhead: 2.55, tracking: .82, scale: 1 }
const closer = { height: 7.8, distance: 10.8, targetHeight: .82, lookAhead: 0, tracking: 1, scale: .57 }
const tuned = { ...closer }
export const follow = { ...closer }
let useOriginal = false
const panel = document.createElement('aside')
panel.id = 'framing'
panel.innerHTML = '<button id="compare"></button><details><summary>Adjust camera</summary><div id="sliders"></div><button id="defaults">Reset B</button></details>'
panel.hidden = true
document.body.append(panel)
const toggle = panel.querySelector('button')!
function apply(){
 Object.assign(follow, useOriginal ? original : tuned)
 toggle.textContent = useOriginal ? 'A · Original   ⇄   C' : 'B · Closer   ⇄   C'
 toggle.title = 'Switch Tea Buddies camera presets (C)'
}
toggle.onclick = () => { useOriginal = !useOriginal; apply(); toggle.blur() }
window.addEventListener('keydown', e=>{
 if(e.code==='KeyF' && !e.repeat)panel.hidden = !panel.hidden
 if(e.code==='KeyC' && !e.repeat && !document.body.classList.contains('overview'))toggle.click()
})
function sliders(){
 const host=panel.querySelector('#sliders')!
 host.replaceChildren()
 for(const [name,key,min,max,step] of [
 ['Runner size','scale',.45,1.15,.01],['Height','height',5,14,.1],['Distance','distance',8,20,.1],['Look ahead','lookAhead',-2,4,.1]
 ] as const){
  const label=document.createElement('label')
  const output=document.createElement('output')
  const input=document.createElement('input')
  Object.assign(input,{type:'range',min,max,step,value:tuned[key]})
  const readout=()=>{output.textContent=key==='scale'? Math.round(tuned.scale*100)+'%':tuned[key].toFixed(1)}
  input.oninput=()=>{tuned[key]=input.valueAsNumber;useOriginal=false;apply();readout()}
  readout(); label.append(name,output,input);host.append(label)
 }
}
panel.querySelector<HTMLButtonElement>('#defaults')!.onclick=()=>{Object.assign(tuned,closer);useOriginal=false;apply();sliders()}
sliders()
apply()
