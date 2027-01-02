import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
const port=5198,host='127.0.0.1',address='http://'+host+':'+port+'/stamp-basin.html'
const server=createServer(async(req,res)=>{
 const path=req.url.split('?')[0]
 if(req.headers.host!==host+':'+port||req.method!=='GET'||!(path==='/stamp-basin.html'||/^\/stamp-sets\/set-[123]\/(?:(?:mountain-[1234]|pond-[123]|mound-[1-6])\.txt|default-map\.json)$/.test(path))){
  res.writeHead(404).end();return
 }
 try{
  const file=await readFile(new URL('.'+path,import.meta.url))
  res.writeHead(200,{'Content-Type':path.endsWith('.json')?'application/json':path.endsWith('.txt')?'text/plain; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(file)
 }catch{res.writeHead(404).end()}
})
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 5198 is in use. If Stamp Basin is already running, open '+address:e.message);process.exitCode=1})
server.listen(port,host,()=>{
 console.log('Stamp Basin: '+address+'\nKeep this window open while editing. Ctrl+C stops the server.')
 if(!process.argv.includes('--no-open'))spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{windowsHide:true})
})
