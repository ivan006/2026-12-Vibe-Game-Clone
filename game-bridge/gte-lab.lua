-- Isolated synthetic machine only. Never load into gameplay.
assert(io.open('synthetic-only.flag','r')):close()
local P=PCSX
local r=P.getRegisters()
local d,c=r.CP2D.r,r.CP2C.r
local mem=require('ffi').cast('uint32_t*',P.getMemPtr())
local function pack(x,y) return x%65536+(y%65536)*65536 end
local cases=assert(dofile('cases.lua'))
local index=0
local f=assert(io.open('trace.jsonl','w'))
local function bank(t)
 local out={}
 for i=0,31 do out[#out+1]=string.format('%u',t[i]) end
 return '['..table.concat(out,',')..']'
end
local function capture(label)
 f:write('{"label":"'..label..'","index":'..index..',"data":'..bank(d)..',"control":'..bank(c)..'}\n')
 f:flush()
end
testListener=P.Events.createEventListener('GPU::Vsync',function()
 index=index+1
 local a=cases[index]
 if not a then f:close();P.quit(0);return end
 for i=0,31 do d[i]=0;c[i]=0 end
 for i=0,4 do c[i]=pack(a[2*i+1],a[2*i+2] or 0) end
 c[4]=a[9]
 c[5]=a[10];c[6]=a[11];c[7]=a[12]
 c[24]=a[13]*65536;c[25]=a[14]*65536;c[26]=a[15]
 -- With DQA=1 and DQB=0, MAC0 exposes the hardware division factor.
 c[27]=1
 d[0]=pack(a[16],a[17]);d[1]=a[18]%65536
 mem[0x4000]=0x4a180001
 mem[0x4001]=0x1000ffff
 mem[0x4002]=0
 r.CP0.r[12]=0x40000000
 capture('before')
 hook=P.addBreakpoint(0x80010004,'Exec',4,'Read synthetic projection',function()
  capture('after')
  return false
 end)
 r.pc=0x80010000
end)
