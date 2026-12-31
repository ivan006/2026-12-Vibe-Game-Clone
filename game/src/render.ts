import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture'
import { Texture } from '@babylonjs/core/Materials/Textures/texture'
import { Mesh } from '@babylonjs/core/Meshes/mesh'
import { VertexData } from '@babylonjs/core/Meshes/mesh.vertexData'
import { Engine } from '@babylonjs/core/Engines/engine'
import { Scene } from '@babylonjs/core/scene'
import { Vector3 as V } from '@babylonjs/core/Maths/math.vector'
import { Color3 as C, Color4 } from '@babylonjs/core/Maths/math.color'
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight'
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight'
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial'
import { TransformNode as Node } from '@babylonjs/core/Meshes/transformNode'
import { CreateBox } from '@babylonjs/core/Meshes/Builders/boxBuilder'
import { CreateCylinder } from '@babylonjs/core/Meshes/Builders/cylinderBuilder'
import { CreateSphere } from '@babylonjs/core/Meshes/Builders/sphereBuilder'
import '@babylonjs/core/Materials/standardMaterial'
const el = (s: string) => document.getElementById(s)!
const engine = new Engine(el('game') as HTMLCanvasElement, true),
  scene = new Scene(engine)
scene.clearColor = new Color4(0.24, 0.76, 0.84, 1)
new HemisphericLight('sky', new V(0, 1, 0), scene).intensity = 0.7
new DirectionalLight('sun', new V(-0.55, -1, 0.45), scene).intensity = 0.57
const mats = new Map<string, StandardMaterial>()
function mat(hex: string) {
  if (!mats.has(hex)) {
    const m = new StandardMaterial(hex, scene)
    m.diffuseColor = C.FromHexString('#' + hex)
    m.specularColor = C.Black()
    mats.set(hex, m)
  }
  return mats.get(hex)!
}
function shape(
  kind: string,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  parent?: Node,
) {
  const a =
    kind === 'box'
      ? CreateBox(kind, {}, scene)
      : kind === 'ball'
        ? CreateSphere(kind, { segments: 3 }, scene)
        : CreateCylinder(
            kind,
            {
              height: 1,
              tessellation: kind === 'ring' ? 16 : 7,
              diameterTop: kind === 'cone' ? 0.12 : 1,
            },
            scene,
          )
  a.parent = parent || null
  a.position.set(x, y, z)
  a.scaling.set(w, h, d)
  a.material = mat(c)
  return a
}
const box = shape.bind(null, 'box'),
  ball = shape.bind(null, 'ball'),
  disc = shape.bind(null, 'ring')
const navy = '19374a',
  cream = 'fff4cf',
  gold = 'ffb420',
  teal = '17cec0',
  red = 'f65434'
function group(x: number, z: number) {
  let a = new Node('group', scene)
  a.position.set(x, 0, z)
  return a
}
let seed = 713
function rnd() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function paint(name: string, size: number, draw: (g: CanvasRenderingContext2D) => void) {
  const t = new DynamicTexture(name, size, scene, false, Texture.NEAREST_SAMPLINGMODE)
  draw(t.getContext() as CanvasRenderingContext2D)
  t.update(true)
  const m = new StandardMaterial(name, scene)
  m.diffuseTexture = t
  m.specularColor = C.Black()
  m.backFaceCulling = false
  return m
}
function surface(
  name: string,
  pos: number[],
  uv: number[],
  idx: number[],
  material: StandardMaterial,
) {
  const mesh = new Mesh(name, scene),
    data = new VertexData(),
    normals: number[] = []
  VertexData.ComputeNormals(pos, idx, normals)
  data.positions = pos
  data.indices = idx
  data.normals = normals
  data.uvs = uv
  data.applyToMesh(mesh)
  mesh.material = material
  return mesh
}

export {
  engine,
  scene,
  el,
  mat,
  shape,
  box,
  ball,
  disc,
  navy,
  cream,
  gold,
  teal,
  red,
  group,
  rnd,
  paint,
  surface,
}
