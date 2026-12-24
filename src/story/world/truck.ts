import * as THREE from "three"
import { bake, box, cyl, group } from "./kit"
import { scene, lit, M } from "./stage"
import { cartons, doors, engine, totes, tyres } from "./goods"

const L = 7.4,
  MID = 0.7,
  BACK = MID - L / 2,
  NOSE = MID + L / 2,
  FLOOR = -1.25,
  ROOF = 1.3,
  SIDE = 1.52
const alu = lit("#eef1f6"),
  rib = lit("#c5cdd9"),
  frame = lit("#97a2b3"),
  glass = lit("#1d2a3a"),
  lamp = lit("#ffe9a8")

const extrude = (pts: number[][], w: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(
    new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), {
      depth: w,
      bevelEnabled: false,
    }).translate(0, 0, -w / 2),
    mat,
  )
  m.castShadow = m.receiveShadow = true
  return m
}
const wing = (side: number) => {
  const g = group(
    box(L - 0.08, 0.07, 1.2, alu, 0, 0, side * 0.61),
    box(L - 0.08, SIDE, 0.07, alu, 0, -SIDE / 2 + 0.035, side * 1.21),
    box(L - 0.06, 0.09, 0.1, frame, 0, 0, side * 1.21),
    box(L - 0.06, 0.09, 0.1, frame, 0, -SIDE + 0.06, side * 1.21),
    box(L - 0.1, 0.24, 0.05, M.red, 0, -SIDE + 0.27, side * 1.235),
  )
  for (let i = 0; i < 30; i++) g.add(box(0.06, SIDE - 0.55, 0.04, rib, -3.55 + i * 0.245, -0.56, side * 1.245))
  for (let i = 0; i < 9; i++) g.add(box(0.05, 0.03, 1.1, rib, -3.4 + i * 0.85, 0.045, side * 0.6))
  return g
}
const gate = (side: number) => {
  const g = group(box(L / 2 - 0.08, 0.98, 0.07, alu, 0, 0.5, 0))
  for (const y of [0.18, 0.4, 0.62]) g.add(box(L / 2 - 0.12, 0.05, 0.03, rib, 0, y, side * 0.045))
  g.add(box(L / 2 - 0.1, 0.16, 0.05, M.red, 0, 0.86, side * 0.03))
  for (const x of [-1.5, 0, 1.5]) g.add(box(0.08, 0.3, 0.05, frame, x, 0.12, side * 0.05))
  return g
}
const axle = (x: number) => {
  const w = bake(
    group(
      ...[-1, 1].map((z) => {
        const one = group(
          cyl(0.55, 0.45, M.ink),
          cyl(0.3, 0.47, alu),
          cyl(0.12, 0.52, frame),
          ...[0, 1, 2].map((i) => {
            const b = box(0.52, 0.07, 0.49, frame)
            b.rotation.z = (i * Math.PI) / 3
            return b
          }),
        )
        one.position.z = z
        return one
      }),
    ),
  )
  w.position.set(x, 0.55, 0)
  return w
}

export function wingbox() {
  const cab = group(
    extrude(
      [
        [-0.95, 0.62],
        [0.98, 0.62],
        [1.04, 1.75],
        [0.84, 2.95],
        [0.7, 3.06],
        [-0.95, 3.06],
      ],
      2.3,
      M.red,
    ),
    extrude(
      [
        [-0.95, 3.02],
        [0.62, 3.02],
        [0.1, 3.42],
        [-0.55, 3.66],
        [-0.95, 3.7],
      ],
      2,
      M.red,
    ),
    extrude(
      [
        [1.03, 1.95],
        [1.06, 1.95],
        [0.9, 2.86],
        [0.87, 2.86],
      ],
      2.06,
      glass,
    ),
    extrude(
      [
        [-0.35, 1.95],
        [0.86, 1.95],
        [0.72, 2.8],
        [-0.35, 2.8],
      ],
      2.34,
      glass,
    ),
    box(0.05, 1.9, 2.33, M.redDark, -0.45, 1.85, 0),
    box(0.3, 0.05, 2.36, M.white, -0.15, 1.7, 0),
    box(0.08, 0.5, 1.5, M.ink, 1.02, 1.42, 0),
    ...[1.28, 1.42, 1.56].map((y) => box(0.1, 0.05, 1.4, frame, 1.03, y, 0)),
    box(0.22, 0.42, 2.34, M.white, 0.98, 0.78, 0),
    ...[-0.88, 0.88].map((z) => box(0.1, 0.2, 0.4, lamp, 1.07, 0.86, z)),
    ...[-1, 1].flatMap((k) => [
      box(0.1, 0.62, 0.22, M.ink, 1.06, 2.35, k * 1.34),
      box(0.06, 0.06, 0.4, M.ink, 0.98, 2.68, k * 1.2),
    ]),
  )
  cab.position.x = NOSE + 1.35
  const body = group(
    box(L, 0.12, 2.42, frame, MID, FLOOR, 0),
    box(L - 0.1, 0.02, 2.3, M.wood, MID, FLOOR + 0.07, 0),
    box(0.1, 2.6, 2.42, alu, NOSE - 0.05, 0.02, 0),
    box(L, 0.12, 0.2, frame, MID, ROOF, 0),
    ...[BACK + 0.06, NOSE - 0.06].flatMap((x) => [-1.16, 1.16].map((z) => box(0.12, 2.6, 0.12, frame, x, 0.02, z))),
    ...[-0.59, 0.59].flatMap((z) => [
      box(0.08, 2.4, 1.14, alu, BACK + 0.04, 0.02, z),
      box(0.05, 0.24, 1.12, M.red, BACK - 0.02, -0.08, z),
      ...[-0.25, 0.25].map((d) => box(0.06, 2.3, 0.05, frame, BACK - 0.03, 0.02, z + d)),
    ]),
    box(0.12, 0.12, 2.42, frame, BACK + 0.02, 1.28, 0),
  )
  body.position.y = 2.3
  const chassis = group(
    box(9.2, 0.24, 1, M.ink, 1.7, 0.88, 0),
    box(0.1, 0.16, 2.2, M.ink, BACK + 0.05, 0.6, 0),
    ...[-0.9, 0.9].map((z) => box(0.1, 0.16, 0.4, M.vest, BACK - 0.02, 0.8, z)),
    ...[-1.08, 1.08].flatMap((z) => [
      box(3.6, 0.07, 0.05, frame, 2.1, 0.78, z),
      box(3.6, 0.07, 0.05, frame, 2.1, 0.5, z),
      ...[0.5, 2.1, 3.7].map((x) => box(0.06, 0.5, 0.05, frame, x, 0.78, z)),
    ]),
    cyl(0.28, 1.3, frame, 2.9, 0.68, 0.78, "x"),
    ...[-1, 1].map((z) => box(0.04, 0.5, 0.5, M.ink, BACK + 0.35, 0.55, z)),
  )
  const wheels = [-1.85, -0.65, NOSE + 1.45].map(axle)
  const wings = [1, -1].map((side) => {
    const w = bake(wing(side))
    w.position.set(MID, 2.3 + ROOF, 0)
    return w
  })
  const gates = [1, -1].flatMap((side) =>
    [-1, 1].map((k) => {
      const q = bake(gate(side))
      q.position.set(MID + (k * L) / 4, 2.3 + FLOOR + 0.02, side * 1.22)
      q.userData.side = side
      return q
    }),
  )
  const g = group(bake(group(body, cab, chassis)), ...wheels, ...wings, ...gates)
  scene.add(g)
  return {
    g,
    wheels,
    open(wing: number, gate: number) {
      wings.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * 1.5 * wing))
      gates.forEach((q) => (q.rotation.x = q.userData.side * 3.05 * gate))
    },
  }
}

export const GOODS = [
  { name: "Tools", list: "Git, Postman", kg: 600, x: 3.5 },
  { name: "Data", list: "PostgreSQL", kg: 520, x: 1.4 },
  { name: "Backend", list: "Node.js, Koa", kg: 700, x: -0.7 },
  { name: "Frontend", list: "React", kg: 560, x: -2.1 },
]
const TOTAL = GOODS.reduce((a, g) => a + g.kg, 0)
export const CENTRE = GOODS.reduce((a, g) => a + g.kg * g.x, 0) / TOTAL - MID
export const FRONT = Math.round((0.5 + CENTRE / L) * 100)
export { MID, L }

const stow = group()
const put = (p: THREE.Object3D, x: number, z: number) => {
  p.position.set(x, 0, z)
  stow.add(p)
}
put(doors(), 3.5, 0.57)
put(tyres(), 2.1, 0.57)
put(cartons(3), 0.7, 0.57)
put(engine(), -0.7, 0.57)
put(cartons(4), 3.5, -0.57)
put(totes(5), 2.1, -0.57)
put(cartons(4), 0.7, -0.57)
put(totes(5), -0.7, -0.57)
put(cartons(4), -2.1, -0.57)
export const goods = bake(stow)
goods.position.y = 2.3 + FLOOR + 0.08

export const truck = wingbox()
truck.g.add(goods)
export const convoy = [wingbox(), wingbox()]
convoy.forEach((t) => t.open(0, 0))
