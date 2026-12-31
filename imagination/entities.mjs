import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {collect} from '../observation-type-maps/collect.mjs'
import {toOBJ} from '../observation-interpretation-maps/observe.mjs'
import {parts,clusters,matchParts} from '../observation-interpretation-maps/entities.mjs'
const root=new URL('../',import.meta.url),id=process.argv[2]
if(!/^\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d_OA-012_Entities$/.test(id??''))throw Error('Supply timestamp_OA-012_Entities')
const dir=new URL('observation-data/'+id+'/',root)
mkdirSync(dir)
const src=new URL('observation-data/2026-12-31_19-04-12_OA-009_Rotation/',root)
const views=['before','after'].map(name=>{
  const data=collect('entities',[JSON.parse(read(new URL(name+'.json',src)))])
  write(new URL(name+'.json',dir),JSON.stringify(data))
  const list=parts(data),groups=clusters(list)
  const obj=toOBJ(data)
  write(new URL('observations/'+id+'_'+name+'.obj',root),obj,{flag:'wx'})
  const chunks=obj.split(/^g /m).slice(1).map(s=>'g '+s)
  const info=groups.map((g,i)=>g.map(p=>({id:p.id,xy:p.samples.map(s=>s.xy),chunk:chunks.find(c=>c.startsWith('g C'+(i+1)+'_P'+p.id+'\n'))})))
  console.log(name,groups.map(g=>g.map(p=>p.id)),list.reduce((n,p)=>n+p.samples.length,0))
  return {list,info,image:read(new URL(name+'.png',src)).toString('base64')}
})
const matches=matchParts(views[0].list,views[1].list)
write(new URL('matches.json',dir),JSON.stringify(matches))
const payload=views.map(({info,image},i)=>({info,image,matched:i?matches.filter(Boolean).map(m=>m.id):matches.flatMap((m,j)=>m?[j+1]:[])}))
const viewer=read(new URL('imagination/index.html',root),'utf8')
const html=viewer.replace(/<small>.*?<\/h1>/,'<small>IMAGINATION &nbsp; / &nbsp; OA-012</small><h1>Beyond the terrain</h1>')
.replace(/<input aria-label="Open[^>]+>/,'<input id="file" hidden><select id="angle" aria-label="Camera"><option>Before</option><option>After rotation</option></select><select id="candidate" aria-label="Candidate"></select><select id="part" aria-label="Part"></select><label><input id="overlay" type="checkbox" checked> Points</label>')
.replace('<canvas id="view"',`<style>body{max-width:1460px;padding:2vw}select{background:#25434a;color:white;padding:9px;border-radius:8px;font:inherit}main{display:grid;grid-template-columns:1fr 1fr;gap:18px}#scene{position:relative}img,svg{display:block;width:100%;aspect-ratio:4/3}svg{position:absolute;inset:0;height:100%}#view{height:auto;aspect-ratio:4/3}#info,#legend{display:none}#summary{color:#ffdb86}@media(max-width:800px){main{grid-template-columns:1fr}}</style><main><div id="scene"><img alt="Redux reference" id="shot"><svg id="dots" viewBox="0 0 640 238" preserveAspectRatio="none"></svg></div><canvas id="view"`)
.replace('</canvas>','</canvas></main><p id="summary"></p>')
.replace(/<p>Drag.*?<\/p>/,'<p>Drag to rotate the sample cloud. Colours distinguish candidate clusters in the overview and individual parts when isolated. Proximity suggests a grouping. A match requires identical local coordinates in both captures. Screenshots were taken just before sampling.</p>')
.replace('</script>',()=>`
const views=${JSON.stringify(payload)}
const palette=['ffcd66','50dec8','91baff','ff8a80','dbabff','8be579','fcabdb','ff9654','c9ecff']
const angle=el('angle'),candidate=el('candidate'),part=el('part')
function rebuild(){
 const v=views[angle.selectedIndex],old=candidate.selectedIndex
 candidate.replaceChildren(new Option('All candidates'),...v.info.map((g,i)=>new Option('C'+(i+1)+' / '+g.length+' parts')))
 candidate.selectedIndex=old<0?0:old
 el('shot').src='data:image/png;base64,'+v.image
 selectCandidate()
}
function selectCandidate(){
 const g=views[angle.selectedIndex].info[candidate.selectedIndex-1]||[]
 part.replaceChildren(new Option('All parts'),...g.map(p=>new Option('P'+p.id)))
 part.disabled=!g.length
 show()
}
function show(){
 const v=views[angle.selectedIndex],c=candidate.selectedIndex-1,k=part.selectedIndex-1
 let obj='',dots='',base=0,count=0,matched=0
 v.info.forEach((g,i)=>g.forEach((p,j)=>{
   if(c>=0&&i!==c||k>=0&&j!==k)return
   const hex=palette[c<0?i:j],rgb=hex.match(/../g).map(x=>parseInt(x,16)/255).join(' ')
   const start=Number(p.chunk.match(/^f (\\d+)/m)[1])-1
   for(const line of p.chunk.trim().split('\\n')){
     const a=line.split(' ')
     if(a[0]==='v')obj+=a.slice(0,4).join(' ')+' '+rgb+'\\n'
     else if(a[0]==='f')obj+='f '+a.slice(1).map(n=>Number(n)-start+base).join(' ')+'\\n'
     else obj+=line+'\\n'
   }
   base+=p.xy.length*8;count++;if(v.matched.includes(p.id))matched++
   for(const [x,y] of p.xy)dots+='<ellipse cx="'+x+'" cy="'+y+'" rx="3.1" ry="1.55" fill="#'+hex+'" stroke="#102029" stroke-width=".7"/>'
 }))
 el('dots').innerHTML=dots
 el('summary').textContent=base/8+' measured points   /   '+matched+' of '+count+' parts matched across views'
 openFile(new File([obj],'OA-012.obj'))
}
angle.onchange=rebuild;candidate.onchange=selectCandidate;part.onchange=show
el('overlay').onchange=e=>el('dots').style.display=e.target.checked?'block':'none'
rebuild()
</script>`)
write(new URL('OA-012.html',dir),html)
console.log(dir.pathname)
