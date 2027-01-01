import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Color3 as C } from '@babylonjs/core/Maths/math.color'
import { paint, rnd } from './render'
import { cover, colors, originalTerrain } from './world'
import { trees, heights, side, N, triangles } from './terrain'
// Decorative paving and sand for Bellwater Reach.
const tiers = [
  [-6, 6, 2, 1.5, 1, 4], // lighthouse headland
  [4, 8, 2, 1.5, 1, 3], // high orchard
  [8, 0, 3.5, 1.5, 1, 2],
  [-6, -1, 2, 2, 1, 2],
  [-3, -9, 4, 1, 1, 3],
  [8, -8, 1.5, 2, 1, 2],
]
const pond = [-1, 10, 2, 2.5, 1]

let redraw:()=>void
export function refreshLand(){
  redraw()
  ;(land.diffuseTexture as import('@babylonjs/core/Materials/Textures/dynamicTexture').DynamicTexture).update(true)
}
const land = paint('meadow tiles', 1024, (g) => {
  const px = (x: number) => 512 + 32 * x,
    pz = (z: number) => 512 - 32 * z
  function cobbles(base: string, colors: string[]) {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const q = c.getContext('2d')!
    q.fillStyle = base
    q.fillRect(0, 0, 64, 64)
    for (let j = 0; j < 5; j++)
      for (let i = -1; i < 5; i++) {
        const x = 16 * i + 8 * (j % 2),
          y = j * 13
        const tint = q.createRadialGradient(x + 5, y + 3, 1, x + 8, y + 6, 9)
        tint.addColorStop(0, colors[0])
        tint.addColorStop(0.57, colors[1])
        tint.addColorStop(1, colors[2])
        q.fillStyle = tint
        q.beginPath()
        q.ellipse(x + 8, y + 6, 7.6, 6.1, (rnd() - 0.5) * 0.55, 0, Math.PI * 2)
        q.fill()
      }
    const pattern = g.createPattern(c, 'repeat')!
    pattern.setTransform(new DOMMatrix().scale(0.68))
    return pattern
  }
  const amber = cobbles('#764630', ['#ffe0a2', '#db985c', '#8e533e'])
  const slate = cobbles('#61405d', ['#ffe5d2', '#c89091', '#7a5465'])
  const green = g.createLinearGradient(0, 0, 0, 1024)
  ;['#429720', '#77c623', '#4baa24', '#85c933', '#439822'].forEach((c, i) =>
    green.addColorStop(i / 4, c),
  )
  g.fillStyle = green
  g.fillRect(0, 0, 1024, 1024)
  const grass=g.getImageData(0,0,1024,1024)
  function outline(t: number[], d: number) {
    const [x, z, w, h, c] = t,
      a = w + d,
      b = h + d,
      k = c + d * (2 - Math.SQRT2)
    g.beginPath()
    for (const [i, j] of [
      [-a + k, b],
      [a - k, b],
      [a, b - k],
      [a, -b + k],
      [a - k, -b],
      [-a + k, -b],
      [-a, -b + k],
      [-a, b - k],
    ])
      g.lineTo(px(x + i), pz(z + j))
    g.closePath()
  }
  for (const [i, t] of tiers.entries()) {
    outline(t, t[5] / 2)
    g.fillStyle = i === 2 ? '#659c28' : i === 3 ? '#58912c' : i % 2 ? slate : amber
    g.fill()
    outline(t, 0.14)
    g.strokeStyle = '#347722'
    g.lineWidth = 5
    g.stroke()
    const top = g.createLinearGradient(0, pz(t[1] + t[3]), 0, pz(t[1] - t[3]))
    top.addColorStop(0, '#389522')
    top.addColorStop(0.55, i % 2 ? '#9bce2c' : '#75ce25')
    top.addColorStop(1, '#62b31b')
    g.fillStyle = top
    g.fill()
  }
  // A trail skirts the bank, then turns onto the far shelf.
  g.beginPath()
  const trail = [[-6,0], [-3,0], [-1.5,1.5], [1.5,1.5], [3,0], [6,0]]
  trail.forEach(([x,z],i) => i ? g.lineTo(px(x),pz(z)) : g.moveTo(px(x),pz(z)))
  g.lineJoin = 'bevel'
  g.strokeStyle = '#477321'
  g.lineWidth = 36
  g.stroke()
  g.strokeStyle = slate
  g.lineWidth = 32
  g.stroke()
  g.beginPath()
  for (const [x,z] of [[1.5,1.5],[1.5,6],[3.5,8],[5,8]]) g.lineTo(px(x),pz(z))
  g.strokeStyle = amber
  g.lineWidth = 26
  g.stroke()
  outline(pond, 0.65)
  g.fillStyle = '#ebc879'
  g.fill()
  // Flat leaf rosettes, painted in little drifts, leave the running lanes open.
  for (const [x, z, n] of [
    [-3, -1, 8],
    [3, -1.6, 5],
    [-8, 1, 5],
    [8, 1, 7],
    [0.3, 7.5, 8],
    [-2, -6, 6],
    [8, -8, 5],
    [-8, 7, 3],
  ]) {
    for (let k = 0; k < n; k++) {
      const u = px(x) + (k - n / 2) * 14,
        v = pz(z) + rnd() * 23
      for (let l = 0; l < 7; l++) {
        g.save()
        g.translate(u, v)
        g.rotate(l * 0.9)
        g.beginPath()
        g.ellipse(0, 7, 4.4, 9, 0, 0, Math.PI * 2)
        g.fillStyle = l % 2 ? '#138349' : '#36ac52'
        g.fill()
        g.lineWidth = 1.4
        g.strokeStyle = '#17542c'
        g.stroke()
        g.fillStyle = '#84d95d'
        g.fillRect(-1, 4, 1.5, 9)
        g.restore()
      }
      if (k % 3 === 0) {
        g.fillStyle = '#fff8ae'
        g.fillRect(u - 3, v - 3, 6, 6)
      }
    }
  }
  for (let j = 0; j < 90; j++) {
    const x = px(rnd() * 24 - 12),
      z = pz(rnd() * 24 - 12)
    g.fillStyle = '#18451838'
    g.fillRect(x, z, 3, 4)
    g.fillRect(x + 4, z - 2, 2, 5)
  }
  const meadow=g.getImageData(0,0,1024,1024)
  // Derive banks from the same triangles the player walks on. Cache this
  // background so foliage and paint strokes don't rebuild the terrain.
  let last:number[]=[]
  let background=meadow
  function paintBanks(){
    g.putImageData(grass,0,0)
    const bands=['#2f941e55','#88cf3744','#a3d63f55','#b5da4055','#cfe04f66']
    const paths=Array.from({length:6},()=>new Path2D())
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      for(const face of triangles(j*side+i)){
        const ys=face.map(n=>heights[n])
        const lo=Math.min(...ys),hi=Math.max(...ys)
        if(hi>0.8||lo<0)continue
        const path=paths[hi===lo?Math.round(hi*5):5]
        face.forEach((n,k)=>{
          const x=(n%side)*16,y=(N-Math.floor(n/side))*16
          if(k===0)path.moveTo(x,y)
          else path.lineTo(x,y)
        })
        path.closePath()
      }
    }
    paths.forEach((path,i)=>{g.fillStyle=i===5?slate:bands[i];g.fill(path)})
    return g.getImageData(0,0,1024,1024)
  }
  redraw=()=>{
    if(!last.length || heights.some((v,i)=>v!==last[i])){
      last=heights.slice()
      background=originalTerrain()?meadow:paintBanks()
    }
    g.putImageData(background,0,0)
    cover.forEach((v,k)=>{
      if(!v)return
      g.fillStyle = v===2 ? amber : v===4 ? slate : colors[2][v]
      g.fillRect(k%65*16-8,Math.floor(k/65)*16-8,16,16)
    })
    for (const [x, z, r] of trees) {
      const shadow = g.createRadialGradient(px(x), pz(z), 0, px(x), pz(z), r * 36)
      shadow.addColorStop(0, '#073c22a8')
      shadow.addColorStop(1, '#073c2200')
      g.fillStyle = shadow
      g.fillRect(px(x) - 60, pz(z) - 60, 120, 120)
    }
  }
  redraw()
})
// Single UV strip per side. Rock, grass fringe and rail motif share one bitmap.
function rockPaint(rail: boolean) {
  const m = paint(rail ? 'chalk border' : 'rose granite', 128, (g) => {
    for (let x = 0; x < 128; x++)
      for (let y = 0; y < 128; y++) {
        const u =
          x + Math.sin((x * Math.PI) / 16 + y * 0.04) * 3 + Math.sin((x * Math.PI) / 32) * y * 0.068
        const shade =
          0.51 +
          0.24 * Math.cos((u * Math.PI) / 16) +
          0.12 * Math.sin((u * Math.PI) / 8) +
          0.07 * Math.sin((u * Math.PI) / 4) +
          rnd() * 0.035
        g.fillStyle =
          'rgb(' +
          Math.floor(77 + 173 * shade) +
          ',' +
          Math.floor(36 + 158 * shade) +
          ',' +
          Math.floor(50 + 135 * shade) +
          ')'
        g.fillRect(x, y, 1, 1)
      }
    if (rail) {
      for (const y of [88, 104]) {
        g.fillStyle = '#62372e'
        g.fillRect(0, y, 128, 13)
        g.fillStyle = '#ffe4c8'
        g.fillRect(0, y + 2, 128, 8)
        g.fillStyle = '#fff9e9'
        g.fillRect(0, y + 2, 128, 2)
      }
      for (const x of [16, 80]) {
        g.fillStyle = '#69412d'
        g.fillRect(x, 80, 12, 48)
        g.fillStyle = '#fff3d8'
        g.fillRect(x + 2, 81, 7, 47)
        g.fillStyle = '#bc826e'
        g.fillRect(x + 7, 81, 3, 47)
      }
    }
    for (let i = 0; i < 128; i++) {
      const y =
        19 +
        4 * Math.sin((i * Math.PI) / 16) +
        3 * Math.cos((i * Math.PI) / 8) +
        1.6 * Math.sin((i * Math.PI) / 4)
      g.fillStyle = '#225a19'
      g.fillRect(i, 0, 1, y + 4)
      g.fillStyle = '#52af13'
      g.fillRect(i, 0, 1, y + 2)
      g.fillStyle = '#94db29'
      g.fillRect(i, 0, 1, y - 2)
      g.fillStyle = '#61af22'
      g.fillRect(i, 126 - Math.sin(i * 0.54) * 2, 1, 6)
    }
  })
  m.diffuseTexture!.wrapU = Texture.WRAP_ADDRESSMODE
  m.diffuseTexture!.wrapV = Texture.CLAMP_ADDRESSMODE
  m.emissiveColor = new C(0.14, 0.11, 0.09)
  return m
}
const stone = rockPaint(false),
  striped = rockPaint(true)
const cap = paint('sunlit grass', 128, (g) => {
  const grad = g.createRadialGradient(59, 68, 4, 64, 64, 81)
  grad.addColorStop(0, '#c4ee3a')
  grad.addColorStop(0.68, '#a2dc23')
  grad.addColorStop(1, '#7dc31b')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
})

export { land, stone, striped, cap }
