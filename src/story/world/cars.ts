import * as THREE from "three"
import { bake, box, cyl, group } from "./kit"
import { metal, metalLight } from "./roadside"
import { lit, M } from "./stage"

const glass = lit("#22303f"),
  rubber = lit("#1b2027"),
  tail = lit("#e0301e"),
  beam = lit("#fff6d8")
const cut = (pts: number[][], w: number, mat: THREE.Material, bevel = 0) => {
  const m = new THREE.Mesh(
    new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), {
      depth: w - bevel * 2,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 3,
    }).translate(0, 0, -w / 2 + bevel),
    mat,
  )
  m.castShadow = m.receiveShadow = true
  return m
}
const SHAPES = {
  mpv: {
    body: [
      [-2, 0.36],
      [1.95, 0.36],
      [2.08, 0.58],
      [2.05, 0.84],
      [1.85, 0.95],
      [1.1, 1.06],
      [-2, 1.08],
      [-2.08, 0.75],
    ],
    cabin: [
      [-1.98, 1.02],
      [1.12, 1.02],
      [0.42, 1.7],
      [-1.78, 1.74],
    ],
    roof: [
      [-1.86, 1.69],
      [0.46, 1.66],
      [0.28, 1.79],
      [-1.7, 1.84],
    ],
    posts: [
      [
        [1.14, 1.02],
        [0.98, 1.02],
        [0.3, 1.7],
        [0.44, 1.7],
      ],
      [
        [-0.2, 1.02],
        [-0.32, 1.02],
        [-0.36, 1.72],
        [-0.26, 1.72],
      ],
      [
        [-1.12, 1.02],
        [-1.26, 1.02],
        [-1.24, 1.72],
        [-1.12, 1.72],
      ],
      [
        [-1.8, 1.02],
        [-2, 1.02],
        [-1.8, 1.74],
        [-1.64, 1.74],
      ],
    ],
    doors: [0.92, -0.26, -1.2],
  },
  sedan: {
    body: [
      [-2.12, 0.34],
      [2.05, 0.34],
      [2.18, 0.56],
      [2.1, 0.8],
      [0.98, 0.98],
      [-1.42, 1],
      [-2.1, 0.95],
      [-2.2, 0.66],
    ],
    cabin: [
      [-1.6, 0.95],
      [1.02, 0.95],
      [0.34, 1.5],
      [-0.92, 1.53],
    ],
    roof: [
      [-1.02, 1.48],
      [0.4, 1.46],
      [0.2, 1.57],
      [-0.84, 1.6],
    ],
    posts: [
      [
        [1.04, 0.95],
        [0.88, 0.95],
        [0.22, 1.5],
        [0.36, 1.5],
      ],
      [
        [-0.2, 0.95],
        [-0.32, 0.95],
        [-0.34, 1.52],
        [-0.24, 1.52],
      ],
      [
        [-1.3, 0.95],
        [-1.62, 0.95],
        [-0.94, 1.53],
        [-0.76, 1.53],
      ],
    ],
    doors: [0.84, -0.26, -1.16],
  },
}
export const car = (kind: keyof typeof SHAPES, paint: THREE.Material) => {
  const s = SHAPES[kind],
    back = s.body[0][0],
    front = s.body[1][0]
  const g = group(
    cut(s.body, 1.74, paint, 0.07),
    cut(s.cabin, 1.44, glass),
    cut(s.roof, 1.5, paint, 0.03),
    ...s.posts.map((q) => cut(q, 1.48, paint)),
    box(front - back - 0.3, 0.1, 1.7, rubber, (front + back) / 2, 0.33, 0),
    box(0.06, 0.16, 0.9, rubber, front + 0.14, 0.7, 0),
    box(0.1, 0.13, 1.6, rubber, front + 0.08, 0.42, 0),
    box(0.03, 0.13, 0.42, M.white, front + 0.17, 0.53, 0),
    box(0.03, 0.13, 0.42, M.white, back - 0.12, 0.62, 0),
    box(0.08, 0.13, 1.6, rubber, back - 0.06, 0.42, 0),
    ...[-0.64, 0.64].flatMap((z) => [
      box(0.2, 0.15, 0.36, beam, front + 0.06, 0.76, z),
      box(0.1, 0.24, 0.26, tail, back - 0.06, 0.84, z),
    ]),
    ...[-1, 1].flatMap((k) => [
      box(0.14, 0.13, 0.2, paint, 0.92, 1.12, k * 0.88),
      box(3, 0.05, 0.02, metalLight, 0, 0.55, k * 0.875),
      ...s.doors.map((x) => box(0.025, 0.5, 0.02, metal, x, 0.74, k * 0.872)),
      ...s.doors.slice(0, -1).map((x) => box(0.18, 0.04, 0.03, metal, x - 0.85, 0.88, k * 0.878)),
      ...[-1.28, 1.3].map((x) => cyl(0.43, 0.03, rubber, x, 0.4, k * 0.865)),
    ]),
  )
  const wheels = [-1.28, 1.3].flatMap((x) =>
    [-0.78, 0.78].map((z) => {
      const w = bake(
        group(
          cyl(0.35, 0.24, rubber),
          cyl(0.21, 0.27, metalLight),
          box(0.36, 0.07, 0.29, metal),
          box(0.07, 0.36, 0.29, metal),
        ),
      )
      w.position.set(x, 0.35, z)
      return w
    }),
  )
  const c = group(bake(g), ...wheels)
  c.userData.wheels = wheels
  return c
}
export const roll = (c: THREE.Object3D, x: number, way: number) => {
  c.position.x = x
  c.rotation.y = way > 0 ? 0 : Math.PI
  for (const w of c.userData.wheels as THREE.Object3D[]) w.rotation.z = (-x * way) / 0.35
}
export const carPaint = {
  white: lit("#f6f7f9"),
  blue: lit("#2f7fd6"),
  yellow: lit("#ffc93c"),
  red: lit("#e2442f"),
  silver: lit("#b9c3cf"),
}
