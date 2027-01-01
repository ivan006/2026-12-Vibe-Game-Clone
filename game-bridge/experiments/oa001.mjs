import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=new URL('../sessions/oa001/',import.meta.url)
const files=['LEFT','start','RIGHT','../oa001-before','../../../game/preview','demo-1150','demo-1170','demo-1330']
const images=files.map(f=>'data:image/png;base64,'+fs.readFileSync(new URL(f+'.png',root)).toString('base64'))
const out=new URL('sandbox.html',root)
fs.writeFileSync(out,fs.readFileSync(new URL('./oa001.html',import.meta.url),'utf8').replace('/*IMAGES*/',JSON.stringify(images)))
console.log(fileURLToPath(out))
