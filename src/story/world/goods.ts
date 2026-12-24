import * as THREE from "three"
import { box, cyl, group } from "./kit"
import { lit, M } from "./stage"

const steel = lit("#c3ccd8"),
  steelDark = lit("#7d8898"),
  tote = lit("#2f6fd0"),
  toteDark = lit("#1f4f9c"),
  rubber = lit("#20262f")

export const pallet = () => {
  const g = group()
  for (let i = 0; i < 5; i++) g.add(box(1.3, 0.035, 0.17, M.wood, 0, 0.14, -0.46 + i * 0.23))
  for (const x of [-0.58, 0, 0.58]) g.add(box(0.12, 0.12, 1.1, M.wood, x, 0.06, 0))
  return g
}
const BOX = [0.6, 0.42, 0.5]
export const parcel = (mat = M.red) =>
  group(box(BOX[0], BOX[1], BOX[2], mat), box(BOX[0] + 0.01, 0.43, 0.09, mat === M.red ? M.tape : M.wood))
export const slot = (i: number): [number, number, number] => [
  ((i % 2) - 0.5) * 0.62,
  0.16 + 0.21 + Math.floor(i / 4) * 0.43,
  ((Math.floor(i / 2) % 2) - 0.5) * 0.52,
]

export const cartons = (layers: number) => {
  const g = pallet()
  for (let i = 0; i < layers * 4; i++) {
    const b = parcel(M.carton)
    b.add(box(0.16, 0.12, 0.01, M.white, 0.16, 0.06, 0.253))
    b.position.fromArray(slot(i))
    g.add(b)
  }
  return g
}
export const tyres = () => {
  const g = pallet()
  for (const x of [-0.32, 0.32])
    for (const z of [-0.28, 0.28])
      for (let k = 0; k < 5; k++) {
        const y = 0.28 + k * 0.245
        g.add(cyl(0.28, 0.21, rubber, x, y, z, "y"), cyl(0.17, 0.235, steel, x, y, z, "y"))
        if (k === 4) g.add(cyl(0.05, 0.25, rubber, x, y, z, "y"))
      }
  return g
}
export const totes = (layers: number) => {
  const g = pallet()
  for (let k = 0; k < layers; k++)
    for (const x of [-0.32, 0.32])
      for (const z of [-0.27, 0.27]) {
        const y = 0.16 + k * 0.36
        g.add(box(0.58, 0.32, 0.48, tote, x, y + 0.16, z), box(0.62, 0.06, 0.52, toteDark, x, y + 0.31, z))
        if (k < layers - 1) continue
        g.add(box(0.52, 0.02, 0.42, rubber, x, y + 0.345, z))
        for (const dx of [-0.13, 0.13])
          g.add(cyl(0.12, 0.08, steel, x + dx, y + 0.38, z, "y"), cyl(0.05, 0.1, steelDark, x + dx, y + 0.39, z, "y"))
      }
  return g
}
export const engine = () => {
  const g = pallet()
  for (const x of [-0.6, 0.6]) for (const z of [-0.5, 0.5]) g.add(box(0.08, 1.35, 0.08, M.wood, x, 0.83, z))
  for (const y of [0.24, 1.48])
    for (const k of [-1, 1])
      g.add(box(1.28, 0.08, 0.06, M.wood, 0, y, k * 0.5), box(0.06, 0.08, 1.06, M.wood, k * 0.6, y, 0))
  g.add(
    box(0.72, 0.5, 0.5, steel, 0, 0.62, 0),
    box(0.6, 0.18, 0.4, steelDark, 0, 0.3, 0),
    box(0.68, 0.16, 0.34, M.red, 0, 0.95, 0),
    ...[-0.24, -0.08, 0.08, 0.24].map((x) => cyl(0.045, 0.1, M.ink, x, 1.07, 0, "y")),
    ...[-0.24, -0.08, 0.08, 0.24].map((x) => cyl(0.06, 0.2, steelDark, x, 0.72, 0.32)),
    box(0.66, 0.1, 0.1, steelDark, 0, 0.72, 0.42),
    cyl(0.16, 0.07, M.ink, 0.41, 0.52, 0.06, "x"),
    cyl(0.1, 0.07, M.ink, 0.41, 0.82, -0.1, "x"),
  )
  return g
}
export const doors = () => {
  const g = pallet()
  const s = new THREE.Shape(
    [
      [-0.52, 0],
      [0.46, 0],
      [0.54, 0.55],
      [0.5, 0.66],
      [0.22, 1.12],
      [-0.44, 1.16],
      [-0.52, 0.66],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
  )
  s.holes.push(
    new THREE.Path(
      [
        [-0.42, 0.7],
        [0.38, 0.68],
        [0.16, 1.03],
        [-0.36, 1.06],
      ].map(([a, b]) => new THREE.Vector2(a, b)),
    ),
  )
  const paints = [M.white, M.red, steel, M.white, tote]
  paints.forEach((mat, i) => {
    const d = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }), mat)
    d.position.set(0, 0.2, 0.36 - i * 0.2)
    g.add(d, box(0.16, 0.04, 0.03, M.ink, -0.36, 0.72, 0.445 - i * 0.2))
  })
  for (const x of [-0.61, 0.61])
    g.add(
      ...[-0.5, 0.5].map((z) => box(0.06, 1.35, 0.06, M.helmet, x, 0.83, z)),
      box(0.06, 0.06, 1.06, M.helmet, x, 1.48, 0),
      box(0.06, 0.06, 1.06, M.helmet, x, 0.5, 0),
    )
  return g
}
