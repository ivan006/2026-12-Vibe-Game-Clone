import { checkClosed, restoreSlotOne } from './quick-launch.mjs'
import { spawn } from 'node:child_process'
import { copyFile, readFile, stat } from 'node:fs/promises'
import { dirname, isAbsolute, join } from 'node:path'
import { once } from 'node:events'

async function launch() {
  const options = process.argv.slice(2)
  const modes = options.filter(arg => arg !== '--check')
  const mode = modes[0] ?? 'bridge'
  if (modes.length > 1 || !['normal','http','bridge','quick'].includes(mode)) {
    throw Error('Usage: node launchers/launch.mjs [normal|http|bridge|quick] [--check]')
  }
  const config = new URL('../local.json', import.meta.url)
  const probe = new URL('../01-run-world/probe.lua', import.meta.url)
  const paths = JSON.parse((await readFile(config, 'utf8')).replace(/^\uFEFF/, ''))
  for (const name of ['emulator', 'bios', 'disc']) {
    const path = paths[name]
    if (!path || !isAbsolute(path) || !(await stat(path)).isFile()) {
      throw Error('Check the absolute file path for ' + name)
    }
  }
  const {emulator, bios, disc} = paths
  if (['bridge','quick'].includes(mode) && !(await stat(probe)).isFile()) throw Error('Missing probe.lua')
  if (disc.toLowerCase().endsWith('.cue')) {
    const cue = await readFile(disc, 'utf8')
    for (const [,track] of cue.matchAll(/^\s*FILE\s+"([^"]+)"/gmi)) {
      if (!(await stat(join(dirname(disc), track))).isFile()) throw Error('Missing track ' + track)
    }
  }
  const args = ['-interpreter', mode === 'normal' ? '-no-webserver' : '-webserver',
    '-bios', bios, '-iso', disc]
  if (['bridge','quick'].includes(mode)) args.push('-dofile', 'redux-bridge-probe.lua')
  args.push('-run')
  if (options.includes('--check')) {
    console.log(JSON.stringify({mode, args}))
    return
  }
  if (mode === 'quick') checkClosed()
  const cwd = dirname(emulator)
  if (['bridge','quick'].includes(mode)) await copyFile(probe, join(cwd, 'redux-bridge-probe.lua'))
  const child = spawn(emulator, args, {cwd, detached:true, stdio:'ignore'})
  await once(child, 'spawn')
  child.unref()
  if (mode === 'quick') await restoreSlotOne()
}
launch().catch(error => { console.error(error.message); process.exitCode = 1 })

