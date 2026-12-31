local P=PCSX
local ffi=require('ffi')
local bit=require('bit')
local mem=ffi.cast('uint32_t*',P.getMemPtr())
local hooks,stats,seen,ref,active={},nil,{},nil,false
local function clear()
 active=false
 for _,h in ipairs(hooks) do h:remove() end
 hooks={}
end
local markers={}
local function collect()
 markers={}
 clear()
 seen={}
 stats={sites=0,single=0,triple=0,unique=0,reused=0,changed=0,shared=0,changedFromIdle=0,checked=0,depthMatch=0,skipped=0,errors=0}
 local a=stats
 local r=P.getRegisters()
 local function attach(i,word)
  local pc=0x80000000+4*i
  local triple=bit.band(word,63)==48
  local pending=nil
  local function before()
   if not active or mem[i]~=word then return end
   if triple then a.triple=a.triple+1 else a.single=a.single+1 end
   local d,c=r.CP2D.r,r.CP2C.r
   pending=nil
   if bit.band(word,0x80000)==0 then a.skipped=a.skipped+1;return end
   local t={cycle=tonumber(r.cycle),rows={}}
   local controls={}
   for j=0,7 do controls[#controls+1]=bit.tobit(c[j]) end
   for j=24,26 do controls[#controls+1]=bit.tobit(c[j]) end
   local function lo(n) return bit.arshift(bit.lshift(n,16),16) end
   for j=0,(triple and 2 or 0) do
    local x,y,z=lo(d[2*j]),bit.arshift(d[2*j],16),lo(d[2*j+1])
    t.rows[#t.rows+1]={pc,x,y,z,unpack(controls)}
   end
   pending=t
  end
  local function after()
   if not active or not pending then return end
   local t=pending;pending=nil
   local dt=tonumber(r.cycle)-t.cycle
   if dt<0 or dt>100 then a.skipped=a.skipped+1;return end
   for k,row in ipairs(t.rows) do
    local i=3-#t.rows+k
    row[#row+1]=tonumber(r.CP2D.r[16+i])
    row[#row+1]=bit.tobit(r.CP2D.r[11+i])
    markers[#markers+1]='['..table.concat(row,',')..']'
    a.checked=a.checked+1
   end
  end
  local function safe(fn)
   return function() if not pcall(fn) then a.errors=a.errors+1 end;return true end
  end
  hooks[#hooks+1]=P.addBreakpoint(pc,'Exec',4,'Projection count',safe(before))
  hooks[#hooks+1]=P.addBreakpoint(pc+4,'Exec',4,'Depth check',safe(after))
 end
 for i=0,524286 do
  local w=mem[i]
  local op=bit.band(w,0xfe00003f)
  if op==0x4a000001 or op==0x4a000030 then
   a.sites=a.sites+1
   if a.sites<=512 then attach(i,tonumber(w)) end
  end
 end
 active=true
end
P.WebServer.Handlers.gtecount=function(req)
 local action=req.body
 if action=='start' then collect()
 elseif action=='baseline' then clear();ref=seen
 elseif action=='stop' then clear()
 elseif action=='release' then markers={}; clear();seen={};ref=nil end
 local out={}
 if action=='stop' then out[1]='"points":['..table.concat(markers,',')..']' end
 for k,v in pairs(stats or {}) do out[#out+1]='"'..k..'":'..tostring(v) end
 out[#out+1]='"hooks":'..#hooks
 return '{'..table.concat(out,',')..'}'
end
