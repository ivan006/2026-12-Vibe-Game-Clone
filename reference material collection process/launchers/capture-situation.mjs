import {selectEntityPackets} from '../02-scout/entity-packets.mjs'
import {entitySurfaces} from '../03-understand/entity-surfaces.mjs'
import {existsSync, mkdirSync, readdirSync, writeFileSync} from 'node:fs'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {snapshotRAM, matchPackets} from '../01-run-world/runtime.mjs'
import {collect} from '../02-scout/collect.mjs'
import {terrain} from '../03-understand/terrain.mjs'
import {diagonals} from '../03-understand/diagonals.mjs'
import {parts, clusters} from '../03-understand/entities.mjs'
import {projection} from '../03-understand/projection.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
import {api,main as command,screenshot} from '../01-run-world/client.mjs'
import {readFileSync} from 'node:fs'

function usage() {
  console.log(`Usage:
  node launchers/capture-situation.mjs [Label] [--do KEY:TICKS,KEY:TICKS] [--oa OA-XXX] [--sc SC-XXX] [--vsyncs 4] [--screen-delay 0] [--allow-nudge]

Each attempt samples one VSync. The paused position is restored after all inputs.
Examples:
  node launchers/capture-situation.mjs
  node launchers/capture-situation.mjs Switched-buddy --do TRIANGLE:6,NONE:36
  node launchers/capture-situation.mjs Camera-rotated --do SELECT:6,NONE:54
  node launchers/capture-situation.mjs After-move --do RIGHT:18,DOWN:12 --allow-nudge

Keys: NONE, UP, DOWN, LEFT, RIGHT, CROSS, CIRCLE, SQUARE, TRIANGLE, L1, L2, R1, R2, SELECT, START
Requires an already-open, paused PCSX-Redux launched with Start-Redux-Situation-Probe.cmd.`)
}

export function parseArgs(argv) {
  const opts = {label: 'Live-situation', steps: [], oa: null, sc: null, vsyncs: 4, screenDelay: 0, allowNudge: false, help: false}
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
        if (!'NONE UP DOWN LEFT RIGHT CROSS CIRCLE SQUARE TRIANGLE L1 L2 R1 R2 SELECT START'.split(' ').includes(key) || !Number.isInteger(n) || n < 1 || n > 600) {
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
     } else if (a === '--screen-delay') {
      opts.screenDelay=Number(argv[++i])
      if(!Number.isInteger(opts.screenDelay)||opts.screenDelay<0||opts.screenDelay>10)throw Error('Invalid screen delay (0..10)')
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

function makeTimestamp() {
  const d = new Date()
  const p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}`
}

export function nextId(root,prefix,requested,reserved=[]) {
  const used=new Set(reserved.map(id=>Number(id.split("-")[1])))
  const scan=name=>{
    const m=name.match(new RegExp('(?:^|_)'+prefix+'-(\\d+)(?:_|$|\\.)'))
    if(m)used.add(Number(m[1]))
  }
  for(const folder of [prefix==='OA'?'03-understand/observations':'04-situation/situations','02-scout/raw-data']){
    const dir=resolve(root,folder)
    if(!existsSync(dir))continue
    for(const name of readdirSync(dir)){
      scan(name)
      const path=resolve(dir,name,'meta.json')
      if(folder==='02-scout/raw-data' && existsSync(path)){
        const meta=JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))
        if(prefix==='OA')for(const id of Object.values(meta.observationIds??{}))scan(id)
        scan(meta[prefix==='OA'?'oaId':'scId']??'')
      }
    }
  }
  if(requested && used.has(Number(requested.split('-')[1])))throw Error('ID already used: '+requested)
  return requested??prefix+'-'+String(Math.max(0,...used)+1).padStart(3,'0')
}

export function rank(frame){
  if(!frame.terrainData.rows.length || frame.projStats.mismatches ||
    (!frame.grid.match && frame.grid.reason!=='missing or incomplete grid'))return -1
  return (frame.entSummary?.parts?1e8:0)+(frame.diag?1e6:0)+
    ((frame.diag?.planarQuads??0)+(frame.diag?.pairs??0))*1000+frame.terrainData.rows.length
}

export async function sampleTrial(opts,io) {
  const executed=[],attempts=[]
  let best=null
  if(!(await io.trial('capture')).ok)throw Error('Temporary capture failed')
  try{
    for(const {key,n} of opts.steps)executed.push({key,n,tick:await io.step(key,n)})
    async function sample(){
      for(let i=0;i<opts.vsyncs;i++){
        const f=await io.frame()
        const score=rank(f)
        attempts.push({tick:f.tick,score,terrain:f.terrainData.rows.length,grid:f.grid,entities:f.entSummary,diagonals:f.diag})
        if(score>=0&&(!best||score>rank(best)))best={...f,inputs:executed.slice()}
        if(score>=0&&f.entSummary?.parts&&f.diag)break
      }
    }
    await sample()
    if(opts.allowNudge && !best?.diag){
      executed.push({key:'RIGHT',n:10,tick:await io.step('RIGHT',10),note:'assisted capture'})
      await sample()
    }
    if(!best)throw Error('No usable single-frame terrain sample. Check the projection probe and try another view.')
    return {best,executed,attempts}
  }finally{
    try{await io.cleanup()}finally{
      if(!(await io.trial('finish')).ok)throw Error('Redux restoration not confirmed')
    }
  }
}

const stepKey=async(key,n)=>(await command(['press',key,String(n)])).tick
const probe=action=>api('lua/gtecount',action)

async function captureOnce(delay,focused) {
  const beforeRAM=await snapshotRAM()
  const startRes=await probe(focused?'begin':'start')
  if (!startRes.hooks)throw Error('No projection hooks. Check debugger mode.')
  const tick=await stepKey('NONE',1)
  const capture=await probe(focused?'end':'stop')
  if(focused && (capture.active || capture.hooks!==4 || capture.generation!==startRes.generation))throw Error('Unexpected projection sample')
  const afterRAM=await snapshotRAM()
  if(capture.errors)throw Error('Projection probe errors: '+capture.errors)
  const screenTick=delay?await stepKey('NONE',delay):tick
  const png=await screenshot()
  const terrainData = collect('terrain', [capture], beforeRAM, afterRAM)
  const grid = terrain(terrainData.rows)
  const matched = terrainData.packets?.length ? matchPackets(terrainData.rows, terrainData.packets) : []
  const candidate = matched.length ? diagonals({rows: terrainData.rows, h: matched}) : null
  const diag = candidate?.planarQuads || candidate?.pairs ? candidate : null
  const projData = collect('projection', [capture])
  const projStats = projection(projData.rows)

  let entData = null
  let entSummary = null
  if (terrainData.rows.length) {
    try {
      entData = collect('entities', [capture])
      entData.packets = selectEntityPackets(entData,beforeRAM,afterRAM)
      const ps = parts(entData)
      entSummary = {parts: ps.length, clusters: clusters(ps).length, rows: entData.rows.length, packets: entData.packets.length}
    } catch (e) {
      entSummary = {error: e.message}
    }
  }
  return {tick, screenTick, sites: startRes.sites, capture, terrainData, projData, entData, png, grid, diag, projStats, entSummary}
}

async function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.help) return usage()

  const oaId=nextId(ROOT,'OA',opts.oa)
  const scId=nextId(ROOT,'SC',opts.sc)
  const flow=await command(['status'])
  if(flow.running!==false||!flow.debugger||flow.isDynarec)throw Error('Use Start-Redux-Situation-Probe.cmd and pause Redux first.')
  const initial=await command(['regs'])
  const status=await probe('ping')
  const focused=status.focused===false
  let armed=false
  if(initial.left || status.hooks)throw Error('Bridge already busy')
  const {best,executed,attempts}=await sampleTrial(opts,{
    trial:action=>api('lua/trial',action),
    step:stepKey,
    async frame(){
      if(focused&&!armed){
        const ready=await probe('arm')
        if(!ready.focused||ready.hooks!==4)throw Error('Focused probe not ready')
        armed=true
      }
      return captureOnce(opts.screenDelay,focused)
    },
    async cleanup(){
      try{await command(['stop'])}finally{
        if((await probe('release')).hooks!==0)throw Error('Projection hooks still active')
      }
    }
  })
  const restored=await command(['regs'])
  if((await command(['status'])).running!==false || restored.left || initial.pc!==restored.pc ||
      JSON.stringify(initial.gpr)!==JSON.stringify(restored.gpr))throw Error('Paused state restoration could not be verified')
  const observationIds={terrain:oaId}
  const surfaces=best.entSummary?.parts?entitySurfaces(best.entData):null
  if(surfaces)observationIds.entities=nextId(ROOT,'OA',null,Object.values(observationIds))
  if(surfaces?.report.faces)observationIds.entitySurfaces=nextId(ROOT,'OA',null,Object.values(observationIds))
  const ts=makeTimestamp()
  const dataId = `${ts}_${oaId}_${opts.label}`
  const dataDir = `${ROOT}/02-scout/raw-data/${dataId}`
  mkdirSync(dataDir, {recursive: true})

  writeFileSync(`${dataDir}/terrain.json`, JSON.stringify(best.terrainData), {flag: 'wx'})
  writeFileSync(`${dataDir}/projection.json`, JSON.stringify(best.projData), {flag: 'wx'})
  if (best.entData?.rows?.length) {
    writeFileSync(`${dataDir}/entities.json`, JSON.stringify(best.entData), {flag: 'wx'})
  }
  writeFileSync(`${dataDir}/frame.png`, best.png, {flag: 'wx'})
  writeFileSync(`${dataDir}/meta.json`, JSON.stringify({
    ts, oaId, observationIds, scId, label: opts.label, tick: best.tick, sites: best.sites,
    inputs: best.inputs, executed, attempts, screenTick: best.screenTick, screenDelay: opts.screenDelay,
    grid: best.grid,
    diagonals: best.diag,
    projectedMismatches: best.projStats.mismatches,
    projectedOutside: best.projStats.outside,
    entities: best.entSummary,
  }, null, 2), {flag: 'wx'})

  if (!best.terrainData.rows.length) {
    throw Error(`No terrain rows captured (saved raw data in 02-scout/raw-data/${dataId}). Check if Redux was running markers.lua instead of projection-probe.lua.`)
  }

  const terrainObjName = `${ts}_${oaId}_Terrain-surface.obj`
  const terrainObjId = terrainObjName.slice(0, -4)
  const observeArgs = [
    `${ROOT}/03-understand/observe.mjs`,
    `${dataDir}/terrain.json`,
    terrainObjId,
  ]
  execFileSync(process.execPath, observeArgs, {cwd: ROOT, stdio: 'inherit'})

  const situationSources = [terrainObjName]
  const surfaceFiles=[]
  if (best.entSummary?.parts) {
    const entObjId = `${ts}_${observationIds.entities}_Entities`
    execFileSync(process.execPath, [
      `${ROOT}/03-understand/observe.mjs`,
      `${dataDir}/entities.json`,
      entObjId,
    ], {cwd: ROOT, stdio: 'inherit'})
    situationSources.push(`${entObjId}.obj`)
  }

  if(best.entSummary?.parts){
    const {obj,report}=surfaces
    const prefix=resolve(ROOT,'03-understand/observations',ts+'_'+(observationIds.entitySurfaces??observationIds.entities)+'_Entity-surfaces')
    writeFileSync(prefix+'.json',JSON.stringify(report,null,2),{flag:'wx'})
    surfaceFiles.push(prefix+'.json')
    if(report.faces){
      writeFileSync(prefix+'.obj',obj,{flag:'wx'})
      surfaceFiles.push(prefix+'.obj')
      situationSources.push(ts+'_'+observationIds.entitySurfaces+'_Entity-surfaces.obj')
    }
  }

  let situationObjPath = null
  let situationPngPath = null
  if (situationSources.length >= 2) {
    const situationId = `${ts}_${scId}_${opts.label}`
    execFileSync(process.execPath, [
      `${ROOT}/04-situation/situation.mjs`,
      situationId,
      ...situationSources,
      '--screenshot',
      `${dataDir}/frame.png`,
    ], {cwd: ROOT, stdio: 'inherit'})
    situationObjPath = `${ROOT}/04-situation/situations/${situationId}.obj`
    situationPngPath = `${ROOT}/04-situation/situations/${situationId}.png`
  }

  console.log(JSON.stringify({
    ok: true,
    tick: best.tick,
    sites: best.sites,
    terrainMode: best.diag ? 'drawn+inferred' : 'inferred',
    grid: best.grid,
    diagonals: best.diag,
    entities: best.entSummary,
    observationIds,
    surfaceFiles,
    observations: situationSources.map(n => `${ROOT}/03-understand/observations/${n}`),
    situationObj: situationObjPath,
    situationPng: situationPngPath,
    reduxLeftPaused: true,
    screenTick: best.screenTick, restored: true,
    note: !situationObjPath ? 'Terrain observation only. No usable entity group for a situation.' : best.diag
      ? 'Measured terrain faces and entity markers captured. Coverage may be partial.'
      : 'Terrain surface inferred from measured points; no draw evidence in this frame. Redux left open and paused.',
  }, null, 2))
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) main().catch(e => {
  console.error(e.message)
  process.exit(1)
})
