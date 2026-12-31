import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {motion} from './motion.mjs'
import {projection} from './projection.mjs'
import {terrain} from './terrain.mjs'
import {diagonals} from './diagonals.mjs'

const root=process.argv[2] || fileURLToPath(new URL('../observations/',import.meta.url))
const cases=[
  ['OA-004','2026-12-31_14-02-59_OA-004_Motion-check',['NONE-1-0.json','RIGHT-1-18.json','RIGHT-1-54.json'],(...runs)=>motion(...runs.map(r=>r.points))],
  ['OA-005','2026-12-31_18-21-58_OA-005_Transform-groups',['0.json'],r=>projection(r.points)],
  ['OA-006','2026-12-31_18-27-33_OA-006_Height-grid',['0.json'],r=>terrain(r.points)],
  ['OA-007','2026-12-31_18-30-28_OA-007_Diagonals',['match0.json'],diagonals]
]
for (const [id,dir,files,run] of cases) {
  const paths=files.map(f=>join(root,dir,f))
  if (!paths.every(p=>existsSync(p))) { console.log(id,'skipped: local observation unavailable'); continue }
  const inputs=paths.map(p=>JSON.parse(readFileSync(p,'utf8').replace(/^\uFEFF/,'')))
  if(inputs.some(r=>r.errors)) throw Error(id+' probe reported errors')
  console.log(id,JSON.stringify(run(...inputs)))
}
