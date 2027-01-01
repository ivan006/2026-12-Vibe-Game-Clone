// Compare screen-unique corner labels across trials. Never learn from the held-out trial.
export function labelled(frame,mode='ordered'){
 const shapes=new Map()
 for(const r of frame.data.rows){
   const transform=r.slice(4,12).join()
   if(!shapes.has(transform)) shapes.set(transform,new Set())
   shapes.get(transform).add(r.slice(1,4).join())
 }
 const lookup=new Map()
 for(const r of frame.data.rows){
  if(!lookup.has(r[16])) lookup.set(r[16],new Set())
  lookup.get(r[16]).add(r.slice(1,12).join())
 }
 const rows=new Map(frame.data.rows.map(r=>[r.slice(1,12).join(),(mode==='shape'?[...shapes.get(r.slice(4,12).join())].sort().join(';')+'|':'')+r.slice(1,4).join()]))
 return frame.packets.filter(p=>p.uv).map(p=>{
   const options=p.xy.map(k=>[...lookup.get(k)].map(key=>rows.get(key)))
   const repeated=new Set(p.xy).size!==p.xy.length
   const keys=p.uv.map((uv,i)=>[p.page,p.clut,mode!=='single'?[p.op,...p.uv,i].join(':'):uv].join('/'))
   return {options,keys,repeated,unique:!repeated&&options.every(a=>a.length===1)}
 })
}
export function evaluate(training,held,mode='ordered'){
 const labels=new Map()
 for(const frame of training)for(const p of labelled(frame,mode))if(p.unique){
  p.keys.forEach((key,i)=>{
    if(!labels.has(key))labels.set(key,new Set())
    labels.get(key).add(p.options[i][0])
  })
 }
 const stats={known:0,attempted:0,wrong:0,ambiguous:0,narrowed:0,contradicted:0,repeated:0}
 for(const p of labelled(held,mode)){
   const guesses=p.keys.map(k=>labels.get(k))
   const complete=guesses.every(s=>s?.size===1)
   const conflict=guesses.some((s,i)=>s?.size===1&&!p.options[i].some(v=>s.has(v)))
   if(p.unique){
     stats.known++
     if(complete){stats.attempted++;if(conflict)stats.wrong++}
   }else{
     stats.ambiguous++
     if(p.repeated){stats.repeated++;continue}
     if(conflict){stats.contradicted++;continue}
     if(complete&&p.options.every((a,i)=>a.filter(x=>guesses[i].has(x)).length===1))stats.narrowed++
   }
 }
 return stats
}
