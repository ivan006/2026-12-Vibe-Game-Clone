// PSX-SPX GTE division. Keep wide products as Numbers, not 32-bit JS bit shifts.
export function quotient(h,z){
 if(h>=2*z)return 0x1ffff
 const scale=2**(Math.clz32(z)-16)
 const d=z*scale
 const index=Math.floor((d-0x7fc0)/128)
 const seed=Math.max(257,Math.floor((Math.floor(0x40000/(index+256))+1)/2))
 const correction=Math.floor((0x2000080-d*seed)/256)
 const inverse=Math.floor((128+correction*seed)/256)
 return Math.min(131071,Math.floor((h*scale*inverse+32768)/65536))
}
