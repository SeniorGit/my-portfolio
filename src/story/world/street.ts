import * as THREE from "three"
import { bake, box, live, group } from "./kit"
import { scene, lit, M } from "./stage"
import { tunnel } from "./highway"
import { bark, bin, kerb, lamp, leaf, leafTop, planter, shelter, streetTree } from "./roadside"
import { signal } from "./signal"

export const city = group()
city.position.x = 900
scene.add(city)
const ground = group()
export const plane = (
  w: number,
  d: number,
  mat: THREE.Material,
  x: number,
  z: number,
  y = 0.01,
  parent: THREE.Object3D = ground,
) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
export const pave = live(lit()),
  tar = new THREE.MeshBasicMaterial(),
  paint = new THREE.MeshBasicMaterial()
export const LANES = [0, -2.7, -5.4],
  PICK = -36,
  STOP = -12.4,
  MOUTH = -60
plane(9, 104, tar, -2.7, -9)
plane(104, 9, tar, -2, 0, 0.012)
for (const x of [-1.35, -4.05])
  for (let z = MOUTH + 2; z < 42; z += 4) if (Math.abs(z) > 8.5) plane(0.16, 1.9, paint, x, z, 0.02)
for (let x = -52; x < 49; x += 4) if (Math.abs(x + 2.7) > 8) plane(1.9, 0.16, paint, x, 0, 0.02)
plane(8.6, 0.4, paint, -2.7, -9.3, 0.02)
export const crossing = (z: number, parent: THREE.Object3D = ground) => {
  for (let i = 0; i < 9; i++) {
    plane(0.55, 2, paint, -6.7 + i, z - 6.6, 0.02, parent)
    plane(0.55, 2, paint, -6.7 + i, z + 6.6, 0.02, parent)
    plane(2, 0.55, paint, 4, z - 4 + i, 0.02, parent)
    plane(2, 0.55, paint, -9.4, z - 4 + i, 0.02, parent)
  }
}
crossing(0)
for (const [w, d, x, z] of [
  [4, 52, 4, -31.4],
  [3.4, 52, -9.2, -31.4],
  [4, 34, 4, 24.8],
  [3.4, 34, -9.2, 24.8],
])
  ground.add(box(w, 0.16, d, pave, x, 0.08, z))
const arrow = (x: number, z: number, side: number) => {
  const pts = side
    ? [
        [-0.12, -1.3],
        [0.12, -1.3],
        [0.12, 0.1],
        [0.62, 0.1],
        [0.62, -0.28],
        [1.2, 0.26],
        [0.62, 0.8],
        [0.62, 0.4],
        [-0.12, 0.4],
      ]
    : [
        [-0.12, -1.3],
        [0.12, -1.3],
        [0.12, 0.5],
        [0.46, 0.5],
        [0, 1.3],
        [-0.46, 0.5],
        [-0.12, 0.5],
      ]
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a * (side || 1), -b))))
  const m = new THREE.Mesh(g.rotateX(-Math.PI / 2), paint)
  m.position.set(x, 0.021, z)
  ground.add(m)
}
for (const z of [-20, -50]) {
  arrow(LANES[0], z, 1)
  arrow(LANES[1], z, 0)
  arrow(LANES[2], z, -1)
}
city.add(bake(ground))
export const gate = tunnel(leaf, leafTop, bark)
gate.rotation.y = Math.PI / 2
gate.position.set(-2.7, 0, MOUTH)
city.add(gate)
export const towers: THREE.Group[] = []
export const tower = (
  x: number,
  z: number,
  w: number,
  d: number,
  h: number,
  i: number,
  parent: THREE.Object3D = city,
) => {
  const g = group()
  g.position.set(x, 0, z)
  if (parent === city) towers.push(g)
  parent.add(g)
  x = z = 0
  const wall = i % 3 ? M.light : M.white
  g.add(
    box(w, h, d, wall, x, h / 2, z),
    box(w + 0.3, 0.3, d + 0.3, M.dark, x, h, z),
    box(w * 0.4, 1, d * 0.4, M.dark, x, h + 0.6, z),
  )
  if (i % 2)
    for (let y = 1.6; y < h - 0.8; y += 1.5)
      g.add(box(w + 0.06, 0.62, d - 0.8, M.dark, x, y, z), box(w - 0.8, 0.62, d + 0.06, M.dark, x, y, z))
  else
    for (let k = -1; k <= 1; k++)
      g.add(
        box(0.7, h - 2, d + 0.06, M.dark, x + (k * w) / 3.4, h / 2 + 0.3, z),
        box(w + 0.06, h - 2, 0.7, M.dark, x, h / 2 + 0.3, z + (k * d) / 3.4),
      )
}
;[
  [-16, -19, 7, 8, 11],
  [-27, -21, 9, 8, 15],
  [-26, 15, 8, 8, 11],
  [-38, 14, 8, 8, 8],
].forEach(([x, z, w, d, h], i) => tower(x, z, w, d, h, i))
const stand = group()
for (const z of [-55, -49, -18, 17, 28, 39]) stand.add(streetTree(4.9, z))
for (const z of [-52, -44, -35, -26, -17, 16, 29]) stand.add(streetTree(-9.8, z))
for (const z of [-46, -14, 22, 36]) stand.add(lamp(2.5, z, -1))
for (const z of [-50, -35, -19, 13, 30]) stand.add(lamp(-8, z, 1))
stand.add(planter(5, -13.4), planter(5, 23.5), planter(-9.8, -22), planter(-9.8, 24.5))
stand.add(shelter(5, -40.6), bin(5, -37.6), bin(-9.6, -13.4))
for (const [from, to] of [
  [-57.4, -8],
  [8, 41.8],
])
  for (const x of [2, -7.5]) kerb(x, from, to, stand)
stand.add(signal(3, 8.6, 8.4))
export const decor = bake(stand)
city.add(decor)
