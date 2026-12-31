import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {parts} from '../observation-interpretation-maps/entities.mjs'
import {audit} from '../observation-interpretation-maps/ambiguity.mjs'
const dir=new URL('../observation-data/2026-12-31_20-05-14_OA-014_Ambiguity/',import.meta.url)
const reports=[15,16,38].map(tick=>{
 const {data,packets}=JSON.parse(read(new URL('RIGHT'+tick+'.json',dir)))
 const r=audit(data,packets),groups=parts(data)
 for(const c of r.collisions){
  const rows=new Map()
  for(const row of data.rows)if(row[16]===((c.y<<16)|(c.x&65535)))rows.set(row.slice(1,12).join(),row[15])
  c.depths=[...rows.values()]
  if(c.ids.length!==c.depths.length)throw Error('Depth sample mismatch')
 }
 return {tick,...r}
})
write(new URL('OA-014.html',dir),read(new URL('ambiguity.html',import.meta.url),'utf8').replace('__REPORTS__',JSON.stringify(reports)))
