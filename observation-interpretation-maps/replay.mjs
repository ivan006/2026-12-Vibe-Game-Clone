import {collect} from '../observation-type-maps/collect.mjs'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {motion} from './motion.mjs'
import {projection} from './projection.mjs'
import {terrain} from './terrain.mjs'
import {diagonals} from './diagonals.mjs'

const root=process.argv[2] || fileURLToPath(new URL('../observation-data/',import.meta.url))
const cases=[
  ['OA-004','2026-12-31_14-02-59_OA-004_Motion-check',['NONE-1-0.json','RIGHT-1-18.json','RIGHT-1-54.json'],(...runs)=>motion(...collect('motion',runs).samples)],
  ['OA-005','2026-12-31_18-21-58_OA-005_Transform-groups',['0.json'],r=>projection(collect('projection',[r]).rows)],
  ['OA-006','2026-12-31_18-27-33_OA-006_Height-grid',['0.json'],r=>terrain(collect('terrain',[r]).rows)],
  ['OA-007','2026-12-31_18-30-28_OA-007_Diagonals',['match0.json'],r=>diagonals({rows:collect('terrain',[r]).rows,h:r.h})]
]
for (const [id,dir,files,run] of cases) {
  const paths=files.map(f=>join(root,dir,f))
  if (!paths.every(p=>existsSync(p))) { console.log(id,'skipped: local observation data unavailable'); continue }
  const inputs=paths.map(p=>JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/,'')))
  if(inputs.some(r=>r.errors)) throw Error(id+' probe reported errors')
  console.log(id,JSON.stringify(run(...inputs)))
}
