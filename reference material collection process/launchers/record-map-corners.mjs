// Walk to two opposite map corners and press Enter. Saves the terrain seen there.
// The middle of the captured terrain is an estimate, not the player position.
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {main as command} from '../01-run-world/client.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const dir=resolve(root,'03-understand/observations')
const list=()=>readdirSync(dir).filter(f=>f.endsWith('Terrain-surface.obj'))

function area(file){
  const points=readFileSync(resolve(dir,file),'utf8').split(/\r?\n/).filter(l=>l.startsWith('v ')).map(l=>l.split(' ').slice(1,4).map(Number))
  const range=axis=>[Math.min(...points.map(p=>p[axis])),Math.max(...points.map(p=>p[axis]))]
  const x=range(0),z=range(2)
  return {middle:[(x[0]+x[1])/2,(z[0]+z[1])/2],x,z}
}

const input=createInterface({input:process.stdin,output:process.stdout})
const corners=[]
try{
  for(let n=1;n<=2;n++){
    await command(['resume'])
    await input.question('Corner '+n+' of 2: walk there (use opposite corners), then press Enter here. ')
    await command(['pause'])
    const before=new Set(list())
    execFileSync(process.execPath,[resolve(root,'launchers/capture-situation.mjs'),'Corner-'+n],{cwd:root,stdio:'inherit'})
    const made=list().find(f=>!before.has(f))
    if(!made) throw Error('No terrain observation at corner '+n)
    corners.push({corner:n,source:made,...area(made)})
    console.log(corners.at(-1))
  }
  const file=resolve(root,'05-worldview/map-corners.json')
  writeFileSync(file,JSON.stringify(corners,null,2))
  console.log('Saved '+file)
}catch(e){
  console.error(e.message)
  process.exitCode=1
}finally{input.close()}
