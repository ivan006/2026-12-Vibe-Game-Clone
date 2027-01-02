import { loadArt } from './src/art'
import { applyWorld, readWorld, migrateWorlds, draft } from './src/world'

async function start(){
  const query = new URLSearchParams(location.search)
  const slot = [1,2,3].find(i=>String(i)===query.get('world')) || 0
  const link = document.createElement('a')
  link.id='editLink'
  link.href='?edit&world='+(slot||1)
  link.textContent=slot?'Edit World '+slot:'World editor'
  document.body.append(link)
  await Promise.all([loadArt(),migrateWorlds()])
  const active=slot && query.has('draft') ? draft(slot) : undefined
  applyWorld(active || await readWorld(slot),!!slot)
  const {preview,resume}=await import('./main')
  const gameURL = new URL(location.href)
  gameURL.searchParams.delete('edit')
  let editing = false
  function close(){
    const panel=document.getElementById('studio')
    if(panel){
      panel.dispatchEvent(new Event('flush-preview'))
      if(!resume()){
        document.getElementById('note')!.textContent='No room to move. Paint a clear patch of Plain at least 7 × 7 pixels wide.'
        return
      }
    }
    document.getElementById('studio')?.setAttribute('hidden','')
    document.body.classList.remove('editing')
    const selected=document.querySelector<HTMLSelectElement>('#slot')?.value
    if(selected){
      gameURL.searchParams.set('world',selected)
      gameURL.searchParams.set('draft','1')
      link.textContent='Edit World '+selected
      link.href='?edit&world='+selected
    }
    history.replaceState(null,'',gameURL)
    editing=false
    window.dispatchEvent(new Event('resize'))
    link.focus()
  }
  async function open(){
    if(editing)return
    editing=true
    window.dispatchEvent(new Event('blur'))
    document.body.classList.add('editing')
    window.dispatchEvent(new Event('resize'))
    try {
      const panel=document.getElementById('studio')
      if(panel) panel.hidden=false
      else await (await import('./src/editor')).edit(slot||1,close,preview)
      const current=document.querySelector<HTMLSelectElement>('#slot')!
      history.replaceState(null,'','?edit&world='+current.value)
      document.getElementById('exit')?.focus({preventScroll:true})
    } catch(error){
      document.getElementById('studio')?.remove()
      close()
      alert(String(error))
    }
  }
  link.onclick=e=>{e.preventDefault();void open()}
  window.addEventListener('keydown',e=>{
    if(!editing)return
    if(/^Key[WASD]$/.test(e.code)&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&document.getElementById('studio')){
      close()
      if(!editing)return
    }
    e.stopImmediatePropagation()
    if(e.key==='Escape')close()
  },true)
  if(query.has('edit'))await open()
}
start().catch(e=>{
  const message=document.createElement('pre')
  message.setAttribute('role','alert')
  message.style.cssText='margin:0;padding:1rem;white-space:pre-wrap;overflow-wrap:anywhere;overflow:auto;max-height:100vh;cursor:text'
  message.textContent='Unable to open world. '+String(e)
  document.body.replaceChildren(message)
})
