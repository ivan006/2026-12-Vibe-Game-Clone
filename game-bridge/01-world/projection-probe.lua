local P=PCSX
local ffi=require('ffi')
local bit=require('bit')
local mem=ffi.cast('uint32_t*',P.getMemPtr())
local hooks,stats,seen,ref,active={},nil,{},nil,false
-- Known projection sites for the tested US build. Validate before attaching.
local targets={0xAF6D8/4,0xB0360/4}
local focused,generation=false,0
local function validTargets()
 for _,i in ipairs(targets) do if mem[i]~=0x4a280030 then return false end end
 return true
end
local function clear()
 focused=false
 active=false
 for _,h in ipairs(hooks) do h:remove() end
 hooks={}
end
local markers={}
local function collect(narrow)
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
   local t={generation=generation,cycle=tonumber(r.cycle),rows={}}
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
   if t.generation~=generation then return end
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
 if narrow then
  for _,i in ipairs(targets) do attach(i,tonumber(mem[i])) end
  focused=true
  a.sites=#targets
  return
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
 if action=='arm' then
  if #hooks>0 then return '{"error":"Projection probe busy"}' end
  if not validTargets() then return '{"error":"Expected projection sites are absent"}' end
  if not pcall(collect,true) then clear();return '{"error":"Could not attach projection hooks"}' end
 elseif action=='begin' then
  if not focused or active or #hooks~=4 then return '{"error":"Focused probe not ready"}' end
  if not validTargets() then return '{"error":"Projection sites changed"}' end
  generation=generation+1
  markers={}
  for k in pairs(stats) do if k~='sites' then stats[k]=0 end end
  active=true
 elseif action=='end' then
  if not focused or not active then return '{"error":"No active sample"}' end
  active=false
 elseif action=='start' then collect(false)
 elseif action=='baseline' then clear();ref=seen
 elseif action=='stop' then clear()
 elseif action=='release' then markers={}; clear();seen={};ref=nil end
 local out={}
 if action=='stop' or action=='end' then out[1]='"points":['..table.concat(markers,',')..']' end
 out[#out+1]='"focused":'..tostring(focused)
 out[#out+1]='"active":'..tostring(active)
 out[#out+1]='"generation":'..generation
 for k,v in pairs(stats or {}) do out[#out+1]='"'..k..'":'..tostring(v) end
 out[#out+1]='"hooks":'..#hooks
 return '{'..table.concat(out,',')..'}'
end
