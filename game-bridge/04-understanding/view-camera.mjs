import {readFileSync as read,readdirSync as list,writeFileSync as write} from 'node:fs'
import {compare,markerCentres} from './camera.mjs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const output=resolve(process.argv[2]??'03-information/data/OA-011.html')
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const src='03-information/data/'+list('03-information/data').find(n=>n.includes('OA-009_'))+'/'
const sites=markerCentres(read('05-observation/observations/'+list('05-observation/observations').find(n=>n.includes('OA-006_')&&n.endsWith('.obj')),'utf8'))
const views=['before','after'].map(name=>{
 const data=JSON.parse(read(src+name+'.json')),png=read(src+name+'.png')
 if(data.errors)throw Error('Probe errors')
 const w=png.readUInt32BE(16),h=png.readUInt32BE(20),result=compare(data.points,sites,w,h)
 console.log(name,w,h,JSON.stringify(result.summary))
 return {...result,w,h,image:png.toString('base64')}
})
write(output,read('04-understanding/view-camera.html','utf8').replace('__VIEWS__',()=>JSON.stringify(views)),{flag:'wx'})
