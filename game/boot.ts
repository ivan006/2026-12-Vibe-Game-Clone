import { applyWorld, readWorld } from './src/world'

async function start(){
  const query = new URLSearchParams(location.search)
  const slot = [1,2,3].find(i=>String(i)===query.get('world')) || 0
  if(query.has('edit')){
    const {edit} = await import('./src/editor')
    return edit(slot||1)
  }
  const link = document.createElement('a')
  link.id='editLink'
  link.href='?edit&world='+(slot||1)
  link.textContent=slot?'Edit World '+slot:'World editor'
  document.body.append(link)
  applyWorld(await readWorld(slot),!!slot)
  await import('./main')
}
start().catch(e=>{document.body.innerText='Unable to open world. '+String(e)})
