-- Synthetic test only. Never load this into a gameplay session.
assert(io.open('synthetic-only.flag','r')):close()
local P=PCSX
local r=P.getRegisters()
local d,c=r.CP2D.r,r.CP2C.r
local function capture(label)
 local f=assert(io.open('trace.jsonl','a'))
 local function bank(t)
  local out={}
  for i=0,31 do out[#out+1]=string.format('%u',t[i]) end
  return '['..table.concat(out,',')..']'
 end
 f:write('{"label":"'..label..'","data":'..bank(d)..',"control":'..bank(c)..'}\n')
 f:close()
end
local phase=0
local function pack(x,y) return x%65536+(y%65536)*65536 end
testListener=P.Events.createEventListener('GPU::Vsync',function()
 phase=phase+1
 if phase==1 then
  for i=0,31 do d[i]=0;c[i]=0 end
  c[0]=4096;c[2]=4096;c[4]=4096;c[7]=256
  c[24]=160*65536;c[25]=120*65536;c[26]=128
  d[0]=pack(32,16);d[1]=0
  d[2]=pack(-31,17);d[3]=0
  d[4]=pack(12,-12);d[5]=256
  local mem=require('ffi').cast('uint32_t*',P.getMemPtr())
  mem[0x4000]=0x4a180001
  mem[0x4001]=0x4a280030
  mem[0x4002]=0x1000ffff
  mem[0x4003]=0
  r.CP0.r[12]=0x40000000
  hooks={}
  for i,name in ipairs({'before','single','triple'}) do
   hooks[i]=P.addBreakpoint(0x80010000+4*(i-1),'Exec',4,'Synthetic projection',function()
    capture(name)
    return false
   end)
  end
  r.pc=0x80010000
 else
  capture('end')
  P.quit(0)
 end
end)
