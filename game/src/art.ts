const files = ['runner','bark','leaves','cliff','cliff-rail','summit','path-amber','path-slate','grass'] as const
type Name = typeof files[number]
const images = new Map<Name,HTMLImageElement>()

export async function loadArt(){
  await Promise.all(files.map(async name=>{
    const image=new Image()
    image.src='./textures/'+name+'.png'
    try{ await image.decode() }
    catch{ throw Error('Cannot load '+image.src) }
    images.set(name,image)
  }))
}
export function drawArt(g:CanvasRenderingContext2D,name:Name){
  g.imageSmoothingEnabled=false
  g.drawImage(images.get(name)!,0,0,g.canvas.width,g.canvas.height)
}
