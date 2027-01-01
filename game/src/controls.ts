import { el } from './render'
import { score, interact } from './mission'
const help = el('help')
help.onclick = () => {
  help.setAttribute('aria-expanded', String(document.body.classList.toggle('help')))
  help.blur()
}
const keys = new Set<string>()
let jumpRequested = false
export function takeJump() {
  const jump = jumpRequested
  jumpRequested = false
  return jump
}
let overview = false
export function resumePlay(){
  if(overview){
    overview=false
    document.body.classList.remove('overview')
    for(const id of ['action','win','zone'])el(id).style.visibility=''
  }
  keys.clear()
  watching=paused=jumpRequested=false
  showMode()
}
window.onkeydown = (e) => {
  if (e.code === 'KeyM' && !e.repeat) {
    overview = !overview
    keys.clear()
    document.body.classList.toggle('overview', overview)
    for (const id of ['action', 'win', 'zone']) el(id).style.visibility = overview ? 'hidden' : ''
    showMode()
    return
  }
  if (e.repeat || overview) return
  if (watching && e.code === 'KeyP') {
    paused = !paused
    showMode()
    return
  }
  if (watching && /^(Arrow|Key[WASDE]|Space)/.test(e.code)) {
    watching = false
    keys.clear()
    showMode()
  }
  if (e.code === 'KeyR') {
    location.replace(location.pathname + (new URLSearchParams(location.search).has('world') ? location.search : ''))
    return
  }
  keys.add(e.code)
  if (e.code === 'KeyE' && score < 3) interact()
  if (e.code === 'Space') jumpRequested = true
}
window.onkeyup = (e) => keys.delete(e.code)
window.onblur = () => keys.clear()
const down = (a: string, b: string) => Number(keys.has('Key' + a) || keys.has('Arrow' + b))
let watching = location.search.includes('watch'),
  paused = false,
  frame = 0
const tour =
  '150 27W 45A 70 1E 100 63D 20W 70 1E 105 14S 45D 60 1E 90 63A 20W 65 1E 90 15D 59W 12D 80 1E 80 17A 64S 80 1E'.split(
    ' ',
  )
function showMode() {
  el('zone').textContent = watching
    ? paused
      ? 'PAUSED · P to resume'
      : 'DEMO · P to pause / WASD to take over'
    : 'BELLWATER REACH'
}
showMode()
export function pollControls() {
  if (overview) return false
  if (watching) {
    if (paused || document.hidden) return false
    keys.clear()
    const action = tour[0] || '',
      key = action.replace(/[0-9]/g, '')
    if (!action) {
      watching = false
      showMode()
    } else if (key === 'E') interact()
    else if (key) keys.add('Key' + key)
    if (++frame === parseInt(action)) {
      frame = 0
      tour.shift()
    }
  }
  return true
}

export { down, overview }
