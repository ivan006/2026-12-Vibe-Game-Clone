import {spawn} from 'node:child_process'
import {mkdirSync, readFileSync, statSync, writeFileSync} from 'node:fs'
import {dirname, isAbsolute, join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {once} from 'node:events'
import {checkClosed, restoreSlotOne} from './quick-launch.mjs'

const BRIDGE = dirname(fileURLToPath(import.meta.url))
const checkOnly = process.argv.includes('--check')
const noSlot = process.argv.includes('--no-slot')

const paths = JSON.parse(readFileSync(join(BRIDGE, '../local.json'), 'utf8').replace(/^\uFEFF/, ''))
for (const name of ['emulator', 'bios', 'disc']) {
  const p = paths[name]
  if (!p || !isAbsolute(p) || !statSync(p).isFile()) {
    throw Error('Check the absolute file path for ' + name)
  }
}

const {emulator, bios, disc} = paths
const tempDir = join(BRIDGE, '../temp')

const activeLua = resolve(join(tempDir, 'situation-probe-active.lua'))
const combined = readFileSync(join(BRIDGE, '../01-run-world/probe.lua'), 'utf8') + '\n' + readFileSync(join(BRIDGE, '../01-run-world/projection-probe.lua'), 'utf8')

const args = ['-interpreter', '-debugger', '-webserver', '-bios', bios, '-iso', disc, '-dofile', activeLua, '-run']
if (checkOnly) {
  console.log(JSON.stringify({activeLua, noSlot, args}))
  process.exit(0)
}

checkClosed()
mkdirSync(tempDir, {recursive: true})
writeFileSync(activeLua, combined)
const child = spawn(emulator, args, {cwd: dirname(emulator), detached: true, stdio: 'ignore'})
await once(child, 'spawn')
child.unref()
if (!noSlot) await restoreSlotOne()
console.log('Redux is open with probe.lua + projection-probe.lua loaded. Run node launchers/capture-situation.mjs when ready.')
