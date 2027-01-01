const closer = { height: 7.6, distance: 6.2, fov: .54, targetHeight: .22, lookAhead: 0, tracking: 1, scale: .36 }
export const follow = { ...closer }
const panel = document.createElement('aside')
panel.id = 'framing'
panel.innerHTML = '<details open><summary>Adjust camera</summary><div id="sliders"></div><button id="defaults">Reset camera</button></details>'
panel.hidden = true
document.body.append(panel)
window.addEventListener('keydown', e=>{
 if(e.code==='KeyF' && !e.repeat)panel.hidden = !panel.hidden
})
function sliders(){
 const host=panel.querySelector('#sliders')!
 host.replaceChildren()
 for(const [name,key,min,max,step] of [
 ['Runner size','scale',.2,1.15,.01],['Height','height',3,14,.1],['Distance','distance',3,20,.1],['Vertical FOV','fov',.4,.95,.01],['Look ahead','lookAhead',-2,4,.1]
 ] as const){
  const label=document.createElement('label')
  const output=document.createElement('output')
  const input=document.createElement('input')
  Object.assign(input,{type:'range',min,max,step,value:follow[key]})
  const readout=()=>{output.textContent=key==='scale'? Math.round(follow.scale*100)+'%':follow[key].toFixed(key==='fov'?2:1)}
  input.oninput=()=>{follow[key]=input.valueAsNumber;readout()}
  readout(); label.append(name,output,input);host.append(label)
 }
}
panel.querySelector<HTMLButtonElement>('#defaults')!.onclick=()=>{Object.assign(follow,closer);sliders()}
sliders()
