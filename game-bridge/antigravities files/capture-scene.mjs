import {existsSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {snapshotRAM, matchPackets} from '../../observation-interpretation-maps/runtime.mjs'
import {collect} from '../../observation-type-maps/collect.mjs'
import {terrain} from '../../observation-interpretation-maps/terrain.mjs'
import {diagonals} from '../../observation-interpretation-maps/diagonals.mjs'
import {parts, clusters} from '../../observation-interpretation-maps/entities.mjs'
import {projection} from '../../observation-interpretation-maps/projection.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const BRIDGE = resolve(HERE, '..')
const ROOT = resolve(BRIDGE, '..')
const PORT = Number(process.env.REDUX_PORT) || 8080
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw Error('Invalid REDUX_PORT')
const BASE = `http://127.0.0.1:${PORT}/api/v1`

function usage() {
  console.log(`Usage:
  node capture-scene.mjs [Label] [--do KEY:TICKS,KEY:TICKS] [--oa OA-XXX] [--sc SC-XXX] [--vsyncs 2] [--allow-nudge]

Examples:
  node capture-scene.mjs
  node capture-scene.mjs Switched-buddy --do TRIANGLE:6,NONE:36
  node capture-scene.mjs Camera-rotated --do SELECT:6,NONE:54
  node capture-scene.mjs After-move --do RIGHT:18,DOWN:12 --allow-nudge

Keys: NONE, UP, DOWN, LEFT, RIGHT, CROSS, CIRCLE, SQUARE, TRIANGLE, L1, L2, R1, R2, SELECT, START
Requires an already-open, paused PCSX-Redux launched with Start-Redux-Scene-Probe.cmd.`)
}

function parseArgs(argv) {
  const opts = {label: 'Live-scene', steps: [], oa: null, sc: null, vsyncs: 2, allowNudge: false, help: false}
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--help' || a === '-h') opts.help = true
    else if (a === '--allow-nudge') opts.allowNudge = true
    else if (a === '--do') {
      const spec = argv[++i]
      if (!spec) throw Error('--do requires KEY:TICKS list')
      for (const token of spec.split(',').filter(Boolean)) {
        const [rawKey, rawN] = token.split(':')
        const key = (rawKey ?? '').toUpperCase()
        const n = Number(rawN)
        if (!/^[A-Z0-9_]+$/.test(key) || !Number.isInteger(n) || n < 1 || n > 600) {
          throw Error(`Invalid --do step "${token}". Use KEY:TICKS (1..600).`)
        }
        opts.steps.push({key, n})
      }
    } else if (a === '--oa') {
      opts.oa = argv[++i]
      if (!/^OA-\d+$/.test(opts.oa ?? '')) throw Error('Invalid --oa (use OA-XXX)')
    } else if (a === '--sc') {
      opts.sc = argv[++i]
      if (!/^SC-\d+$/.test(opts.sc ?? '')) throw Error('Invalid --sc (use SC-XXX)')
    } else if (a === '--vsyncs') {
      opts.vsyncs = Number(argv[++i])
      if (!Number.isInteger(opts.vsyncs) || opts.vsyncs < 1 || opts.vsyncs > 10) {
        throw Error('Invalid --vsyncs (1..10)')
      }
    } else if (a.startsWith('--')) {
      throw Error(`Unknown option: ${a}`)
    } else {
      if (!/^[A-Za-z0-9_-]+$/.test(a)) throw Error(`Invalid label "${a}" (letters, digits, - and _ only)`)
      opts.label = a
    }
  }
  return opts
}

function nextId(dir, prefix) {
  let max = 0
  if (existsSync(dir)) {
    const re = new RegExp(`${prefix}-(\\d+)`)
    for (const name of readdirSync(dir)) {
      const m = name.match(re)
      if (m) max = Math.max(max, Number(m[1]))
    }
  }
  return `${prefix}-${String(max + 1).padStart(3, '0')}`
}

function makeTimestamp() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`
}

async function getJSON(path) {
  const r = await fetch(`${BASE}/${path}`, {redirect: 'error', signal: AbortSignal.timeout(5000)})
  if (!r.ok) throw Error(`GET ${path} HTTP ${r.status}`)
  return r.json()
}

async function postText(path, body, timeout = 30000) {
  const r = await fetch(`${BASE}/${path}`, {
    method: 'POST',
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(timeout),
  })
  if (!r.ok) {
    const hint = r.status === 404 && path.startsWith('lua/')
      ? ' — open Redux with game-bridge/Start-Redux-Scene-Probe.cmd (or load projection-probe.lua).'
      : ''
    throw Error(`POST ${path} HTTP ${r.status}${hint}`)
  }
  return r.text()
}

async function stepKey(key, n) {
  const before = await getJSON('lua/probe')
  if (before.left) throw Error('Pending step already active. Run node redux.mjs stop first.')
  let p = JSON.parse(await postText('lua/probe', `${key} ${n}`))
  const deadline = Date.now() + 30000
  while (p.left) {
    if (Date.now() > deadline) throw Error(`VSync timeout on ${key} ${n}`)
    await new Promise(res => setTimeout(res, 15))
    p = await getJSON('lua/probe')
  }
  const st = await getJSON('execution-flow')
  if (st.running !== false || p.tick - before.tick !== n) {
    throw Error(`Unexpected pause/tick state: running=${st.running}, dt=${p.tick - before.tick}`)
  }
  return p.tick
}

async function captureScreen() {
  const r = await fetch(`${BASE}/screen/still`, {redirect: 'error', signal: AbortSignal.timeout(5000)})
  if (!r.ok) throw Error(`screen/still HTTP ${r.status}`)
  const buf = Buffer.from(await r.arrayBuffer())
  if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error('Expected PNG screenshot')
  return buf
}

async function captureOnce(vsyncs) {
  const beforeRAM = await snapshotRAM()
  const startRes = JSON.parse(await postText('lua/gtecount', 'start', 30000))
  if (!startRes.sites) throw Error('No RTPS/RTPT sites hooked. Make sure Redux was started with -debugger.')
  const tick = await stepKey('NONE', vsyncs)
  const capture = JSON.parse(await postText('lua/gtecount', 'stop', 30000))
  const afterRAM = await snapshotRAM()
  const png = await captureScreen()
  if (capture.errors) throw Error(`Probe errors: ${capture.errors}`)

  const terrainData = collect('terrain', [capture], beforeRAM, afterRAM)
  const grid = terrain(terrainData.rows)
  const matched = terrainData.packets?.length ? matchPackets(terrainData.rows, terrainData.packets) : []
  const diag = matched.length ? diagonals({rows: terrainData.rows, h: matched}) : null
  const projData = collect('projection', [capture])
  const projStats = projection(projData.rows)

  let entData = null
  let entSummary = null
  if (terrainData.rows.length) {
    try {
      entData = collect('entities', [capture])
      const ps = parts(entData)
      entSummary = {parts: ps.length, clusters: clusters(ps).length, rows: entData.rows.length}
    } catch (e) {
      entSummary = {error: e.message}
    }
  }
  return {tick, sites: startRes.sites, capture, terrainData, projData, entData, png, grid, diag, projStats, entSummary}
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) return usage()

  const flow = await getJSON('execution-flow')
  if (flow.running !== false) throw Error('Redux must be paused first (run: node redux.mjs pause).')
  if (!flow.debugger) throw Error('Redux debugger is disabled. Open Redux with Start-Redux-Scene-Probe.cmd.')
  if (flow.isDynarec) throw Error('Redux is in dynarec mode. Open Redux with Start-Redux-Scene-Probe.cmd.')

  // Verify both probe endpoints are loaded before sending any game inputs
  await getJSON('lua/probe')
  await postText('lua/gtecount', 'ping', 5000)

  const executed = []
  for (const s of opts.steps) {
    const tick = await stepKey(s.key, s.n)
    executed.push({key: s.key, n: s.n, tick})
    console.log(`input: ${s.key} ${s.n} -> tick ${tick}`)
  }

  let best = null
  try {
    best = await captureOnce(opts.vsyncs)
    // Shift by 1 VSync once if we landed mid-frame
    if (!best.grid.match) {
      await stepKey('NONE', 1)
      const shifted = await captureOnce(opts.vsyncs)
      if (shifted.grid.match || shifted.terrainData.rows.length > best.terrainData.rows.length) best = shifted
    }
    // Optional nudge if idle frame produced no changed GPU packet words (works for complete or partial lattices)
    if (opts.allowNudge && best.terrainData.rows.length && !best.diag) {
      await stepKey('RIGHT', 10)
      executed.push({key: 'RIGHT', n: 10, note: 'auto-nudge for GPU packet evidence'})
      const nudged = await captureOnce(opts.vsyncs)
      if (nudged.diag) best = nudged
    }
  } finally {
    await postText('lua/gtecount', 'release', 5000).catch(e => console.error('release warning:', e.message))
    await postText('lua/probe', 'stop', 5000).catch(e => console.error('stop warning:', e.message))
  }

  const finalFlow = await getJSON('execution-flow')
  if (finalFlow.running !== false) throw Error('Warning: Redux did not remain paused after capture.')

  const ts = makeTimestamp()
  const oaId = opts.oa ?? nextId(`${ROOT}/observations`, 'OA')
  const scId = opts.sc ?? nextId(`${ROOT}/scenes`, 'SC')
  const dataId = `${ts}_${oaId}_${opts.label}`
  const dataDir = `${ROOT}/observation-data/${dataId}`
  mkdirSync(dataDir, {recursive: true})

  writeFileSync(`${dataDir}/terrain.json`, JSON.stringify(best.terrainData), {flag: 'wx'})
  writeFileSync(`${dataDir}/projection.json`, JSON.stringify(best.projData), {flag: 'wx'})
  if (best.entData?.rows?.length) {
    writeFileSync(`${dataDir}/entities.json`, JSON.stringify(best.entData), {flag: 'wx'})
  }
  writeFileSync(`${dataDir}/frame.png`, best.png, {flag: 'wx'})
  writeFileSync(`${dataDir}/meta.json`, JSON.stringify({
    ts, oaId, scId, label: opts.label, tick: best.tick, sites: best.sites,
    inputs: executed,
    grid: best.grid,
    diagonals: best.diag,
    projectedMismatches: best.projStats.mismatches,
    projectedOutside: best.projStats.outside,
    entities: best.entSummary,
  }, null, 2), {flag: 'wx'})

  if (!best.terrainData.rows.length) {
    throw Error(`No terrain rows captured (saved raw data in observation-data/${dataId}). Check if Redux was running markers.lua instead of projection-probe.lua.`)
  }

  const terrainObjName = `${ts}_${oaId}_${best.diag ? 'Terrain-surface' : 'Terrain'}.obj`
  const terrainObjId = terrainObjName.slice(0, -4)
  const observeArgs = [
    `${ROOT}/observation-interpretation-maps/observe.mjs`,
    `${dataDir}/terrain.json`,
    terrainObjId,
  ]
  if (best.diag) observeArgs.push('--surface')
  execFileSync(process.execPath, observeArgs, {cwd: ROOT, stdio: 'inherit'})

  const sceneSources = [terrainObjName]
  if (best.entData?.rows?.length) {
    const entObjId = `${ts}_${oaId}_Entities`
    execFileSync(process.execPath, [
      `${ROOT}/observation-interpretation-maps/observe.mjs`,
      `${dataDir}/entities.json`,
      entObjId,
    ], {cwd: ROOT, stdio: 'inherit'})
    sceneSources.push(`${entObjId}.obj`)
  }

  let sceneObjPath = null
  let scenePngPath = null
  if (sceneSources.length >= 2) {
    const sceneId = `${ts}_${scId}_${opts.label}`
    execFileSync(process.execPath, [
      `${ROOT}/observation-interpretation-maps/scene.mjs`,
      sceneId,
      ...sceneSources,
      '--screenshot',
      `${dataDir}/frame.png`,
    ], {cwd: ROOT, stdio: 'inherit'})
    sceneObjPath = `${ROOT}/scenes/${sceneId}.obj`
    scenePngPath = `${ROOT}/scenes/${sceneId}.png`
  }

  console.log(JSON.stringify({
    ok: true,
    tick: best.tick,
    sites: best.sites,
    terrainMode: best.diag ? 'surface' : 'markers',
    grid: best.grid,
    diagonals: best.diag,
    entities: best.entSummary,
    observations: sceneSources.map(n => `${ROOT}/observations/${n}`),
    sceneObj: sceneObjPath,
    scenePng: scenePngPath,
    reduxLeftPaused: true,
    note: best.diag
      ? 'Full terrain surface + entities captured. Redux left open and paused.'
      : 'Terrain saved as marker cubes (no changed GPU packets on this idle frame; re-run with --allow-nudge for a surface mesh). Redux left open and paused.',
  }, null, 2))
}

main().catch(e => {
  console.error(e.message)
  process.exit(1)
})
