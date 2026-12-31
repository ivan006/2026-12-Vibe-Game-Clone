import {parts} from './entities.mjs'

// Keep screen collisions separate from the conditional single-part explanation.
export function audit(data,packets){
 const at=new Map()
 for(const group of parts(data))for(const {xy:[x,y]} of group.samples){
   const key=(y<<16)|(x&65535)
   if(!at.has(key))at.set(key,[])
   at.get(key).push(group.id)
 }
 const report={total:packets.length,unique:0,ambiguous:0,repeatedCorner:0,withinPart:0,acrossParts:0,uniqueWithinCommonPart:0,oneCommonPart:0,noCommonPart:0,severalCommonParts:0,byPart:{},collisions:[]}
 for(const {xy} of packets){
   const options=xy.map(k=>at.get(k))
   if(options.some(list=>!list))throw Error('Packet outside observation')
   const repeated=new Set(xy).size!==xy.length
   if(!repeated&&options.every(list=>list.length===1)){report.unique++;continue}
   report.ambiguous++
   if(repeated)report.repeatedCorner++
   else if(options.some(list=>new Set(list).size>1))report.acrossParts++
   else report.withinPart++
   const common=[...new Set(options[0])].filter(id=>options.every(list=>list.includes(id)))
   if(common.length===1){
     report.oneCommonPart++
     if(!repeated && options.every(list=>list.filter(id=>id===common[0]).length===1))report.uniqueWithinCommonPart++
     report.byPart[common[0]]=(report.byPart[common[0]]||0)+1
   }else if(!common.length) report.noCommonPart++
   else report.severalCommonParts++
 }
 for(const [key,ids] of at)if(ids.length>1){
   const count=packets.filter(p=>p.xy.includes(key)).length
   if(count) report.collisions.push({x:key<<16>>16,y:key>>16,ids,count})
 }
 return report
}
