import * as THREE from "three"
import { bake, live, box, group, lettering, ball } from "./kit"
import { car, carPaint } from "./cars"
import { lamp, tree } from "./roadside"
import { scene, lit, M, flat, rnd } from "./stage"

export const TX = 100
flat(TX + 22, 9.5, M.road, (TX - 18) / 2, 2.2)
for (let x = 2; x < TX - 2; x += 4.5) flat(2.2, 0.28, M.mark, x, 2.3, 0.02)
const woods = group()
for (let i = 0; i < 60; i++) {
  const x = 9 + rnd() * 84
  const near = x < 64 ? -19 : -10
  woods.add(tree(x, near - rnd() * 16, 1.6 + rnd() * 2.4, rnd() > 0.4 ? M.dark : M.light))
}
scene.add(bake(woods))
export const sign = (x: number, text: string, side: number) => {
  scene.add(
    box(0.35, 6.6, 0.35, M.dark, x, 3.3, -3),
    box(0.35, 6.6, 0.35, M.dark, x, 3.3, 7.6),
    box(0.3, 0.35, 11, M.dark, x, 6.6, 2.3),
    box(0.3, 2.3, 7, M.dark, x, 6.6, 1.8),
  )
  const l = lettering(text, 6.4, 1.7, "#ffffff")
  l.rotation.y = (side * Math.PI) / 2
  l.position.set(x + side * 0.17, 6.6, 1.8)
  scene.add(l)
}
sign(31, "MODA", 1)
sign(74, "JAKARTA", -1)
export const cars = (
  [
    ["mpv", carPaint.white],
    ["sedan", carPaint.blue],
    ["mpv", carPaint.yellow],
    ["sedan", carPaint.white],
    ["mpv", carPaint.red],
  ] as const
).map(([kind, paint], i) => {
  const c = car(kind, paint)
  c.userData.x = [22, 48, 76, 100, 128][i]
  c.position.z = 4.7
  scene.add(c)
  return c
})
flat(TX + 18, 0.16, M.mark, (TX - 22) / 2, -2.25, 0.02)
flat(TX - 8, 0.16, M.mark, TX / 2 + 4, 6.6, 0.02)
{
  const side = group()
  for (const [z, from] of [
    [-3.7, -18],
    [8.3, 9],
  ]) {
    const to = TX - 2
    side.add(
      box(to - from, 0.2, 0.08, M.light, (from + to) / 2, 0.78, z),
      box(to - from, 0.06, 0.12, M.dark, (from + to) / 2, 0.78, z),
    )
    for (let x = from; x <= to; x += 2.6) side.add(box(0.12, 0.9, 0.14, M.dark, x, 0.45, z + Math.sign(z) * 0.08))
  }
  for (let x = 14; x < TX - 6; x += 17) side.add(lamp(x, -4.3, 1, 7.4, "z"))
  for (let i = 0; i < 34; i++) {
    const x = 12 + i * 2.5,
      r = 0.42 + ((i * 7) % 5) * 0.09
    side.add(ball(r * 1.25, r, r, i % 3 ? M.dark : M.light, x, r * 0.6, -5.6 - ((i * 13) % 7) * 0.28))
  }
  scene.add(bake(side))
}

export const hillMat = live(lit())
export const black = new THREE.MeshBasicMaterial({ color: "#0d1118" })
export const tunnel = (one: THREE.Material = M.dark, two: THREE.Material = M.light, trunk: THREE.Material = M.dark) => {
  const wall = new THREE.Shape(
    [
      [-8.5, 0],
      [8.5, 0],
      [8.5, 8.2],
      [-8.5, 8.2],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
  )
  const hole = new THREE.Path()
  hole.moveTo(-5.2, 0)
  hole.lineTo(-5.2, 2.2)
  hole.absarc(0, 2.2, 5.2, Math.PI, 0, true)
  hole.lineTo(5.2, 0)
  wall.holes.push(hole)
  const face = new THREE.Mesh(
    new THREE.ExtrudeGeometry(wall, { depth: 1.4, bevelEnabled: false, curveSegments: 40 }).rotateY(Math.PI / 2),
    M.light,
  )
  face.castShadow = face.receiveShadow = true
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.45, 0.26, 10, 48, Math.PI).rotateY(Math.PI / 2), M.dark)
  rim.position.set(-0.05, 2.2, 0)
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 7.6).rotateY(-Math.PI / 2), black)
  dark.position.set(1.25, 3.8, 0)
  const hill = ball(24, 13, 23, M.road)
  hill.position.set(25.5, -0.5, 0)
  hill.material = hillMat
  const g = group(
    face,
    rim,
    dark,
    hill,
    box(1.8, 0.5, 17.6, M.dark, 0.7, 8.3, 0),
    box(0.1, 2.2, 0.3, M.dark, -0.05, 1.1, -5.4),
    box(0.1, 2.2, 0.3, M.dark, -0.05, 1.1, 5.4),
  )
  for (let i = 0; i < 26; i++) {
    const a = rnd() * 6.28,
      r = 0.25 + rnd() * 0.6,
      dx = Math.cos(a) * r,
      dz = Math.sin(a) * r,
      y = 13 * Math.sqrt(1 - r * r) - 0.7,
      h = 1.3 + rnd() * 1.6
    const t = tree(25.5 + dx * 24, dz * 23, h, rnd() > 0.35 ? one : two, undefined, trunk)
    t.position.y = y
    g.add(t)
  }
  return bake(g)
}
const tunnelA = tunnel()
tunnelA.position.set(TX, 0, 2.2)
scene.add(tunnelA)
