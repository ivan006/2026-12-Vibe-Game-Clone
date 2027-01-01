// Observations are in image coordinates. Do not infer world units from them.
export function median(ns){
 if(!ns.length)return null
 const a=[...ns].sort((a,b)=>a-b)
 return (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2
}
export function bands(a,b){
 const {width:w,height:h}=a
 if(w!==b.width||h!==b.height)throw Error('Frame dimensions changed')
 return [.27,.52,.74].map(y=>{
  const shifts=[]
  for(const frac of [.10,.19,.28,.37,.63,.72,.81,.90]){
   const offset=Math.round(y*h)*w+Math.round(frac*w)
   const patch=[]
   for(let v=-9;v<=9;v+=3)for(let u=-9;u<=9;u+=3)patch.push(4*(offset+v*w+u))
   const levels=patch.map(i=>a.data[i+1])
   if(Math.max(...levels)-Math.min(...levels)<25)continue
   let best=Infinity,second=Infinity,x=0
   for(let dy=-5;dy<=5;dy++)for(let dx=-18;dx<=18;dx++){
    const shift=4*(dy*w+dx)
    let cost=0
    for(const i of patch)cost+=Math.abs(a.data[i+1]-b.data[i+1+shift])+Math.abs(a.data[i]-b.data[i+shift])
    if(cost<best){second=best;best=cost;x=dx}
    else if(cost<second)second=cost
   }
   if(best<second*.90&&best<patch.length*38&&Math.abs(x)<18)shifts.push(x)
  }
  const dx=median(shifts)
  return {dx:shifts.length>=2&&shifts.filter(x=>Math.abs(x-dx)<=2).length>shifts.length/2?dx:null,n:shifts.length}
 })
}
export function track(frames){
 return frames.map((a,i)=>{
  if(!i)return {dx:0,bands:[]}
  const strips=bands(frames[i-1],a)
  const valid=strips.map(x=>x.dx).filter(Number.isFinite)
  const spread=valid.length>1?Math.max(...valid)-Math.min(...valid):null
  return {bands:strips,dx:valid.length>=2?median(valid):null,spread}
 })
}
export function settled(rows,tolerance){
 // Require three or more consecutive measured intervals through the end.
 const last=rows.findLastIndex(r=>r.dx==null||Math.abs(r.dx)>tolerance)
 return last+3<rows.length?last+1:null
}
