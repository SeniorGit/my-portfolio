import * as THREE from "three"
import { lerp, seg } from "../timeline"
import { totes } from "./goods"
import { bake, box, cyl, group, lettering } from "./kit"
import { PALLET_Z, XL } from "./plan"
import { lit, M, scene } from "./stage"

export const END = XL + 4.75,
  GAP = 1.15,
  BELT = 0.82,
  OUT = XL + 9.1
export const factory = group()
const signs: THREE.Object3D[] = []
factory.position.z = PALLET_Z
const railLen = OUT - END + 0.75,
  railX = (OUT + END) / 2 - 0.05
for (const z of [-0.42, 0.42]) factory.add(box(railLen, 0.15, 0.07, M.helmet, railX, BELT - 0.05, z))
for (let x = END - 0.32; x < OUT + 0.2; x += 0.2) factory.add(cyl(0.065, 0.8, M.white, x, BELT - 0.065, 0))
for (let x = END - 0.2; x < OUT; x += 1.35)
  factory.add(
    ...[-0.42, 0.42].flatMap((z) => [
      box(0.08, BELT - 0.1, 0.08, M.ink, x, (BELT - 0.1) / 2, z),
      box(0.2, 0.04, 0.2, M.ink, x, 0.02, z),
    ]),
    box(0.05, 0.05, 0.84, M.ink, x, 0.25, 0),
  )
factory.add(box(0.06, 0.2, 0.86, M.ink, END - 0.43, BELT + 0.02, 0))
factory.add(
  box(0.07, 0.34, 0.07, M.ink, END + 0.42, BELT + 0.1, 0.5),
  box(0.1, 0.1, 0.1, M.drum, END + 0.42, BELT + 0.3, 0.48),
)
const orange = lit("#ff6a13"),
  steel = lit("#d5dbe6"),
  pane = new THREE.MeshLambertMaterial({ color: "#bfe3ff", transparent: true, opacity: 0.24, depthWrite: false })
const CELL = OUT + 1.75,
  CAB = OUT + 4.35
factory.add(
  box(3.7, 0.5, 2.9, M.white, CELL, 0.26, -0.75),
  box(3.74, 0.12, 2.94, M.helmet, CELL, 0.46, -0.75),
  box(3.7, 0.08, 0.76, M.ink, CELL, BELT - 0.05, 0),
  ...[-1.8, 1.8].flatMap((x) => [-2.15, 0.65].map((z) => box(0.12, 2.75, 0.12, M.ink, CELL + x, 1.8, z))),
  ...[-2.15, 0.65].map((z) => box(3.72, 0.14, 0.14, M.ink, CELL, 3.18, z)),
  ...[-1.8, 1.8].map((x) => box(0.14, 0.14, 2.9, M.ink, CELL + x, 3.18, -0.75)),
  box(1.5, 1.7, 2.5, M.white, CAB, 0.87, -0.55),
  box(1.54, 0.2, 2.54, M.ink, CAB, 0.12, -0.55),
  box(1.52, 0.12, 2.52, orange, CAB, 1.7, -0.55),
  box(0.95, 0.6, 0.06, M.ink, CAB - 0.05, 1.22, 0.71),
  box(0.82, 0.46, 0.06, M.drum, CAB - 0.05, 1.22, 0.73),
  box(0.5, 0.06, 0.02, M.white, CAB - 0.14, 1.33, 0.765),
  box(0.3, 0.06, 0.02, M.leaf, CAB - 0.24, 1.2, 0.765),
  ...[M.red, M.helmet, M.leaf].map((m, i) => cyl(0.07, 0.08, m, CAB - 0.27 + i * 0.22, 0.72, 0.72)),
  cyl(0.05, 0.6, M.ink, CAB + 0.5, 2.05, -1.4, "y"),
  ...[M.leaf, M.helmet, M.red].map((m, i) => cyl(0.11, 0.17, m, CAB + 0.5, 2.42 + i * 0.18, -1.4, "y")),
)
{
  const b = totes(1)
  b.position.set(CELL - 1.05, 0.5, -1.4)
  factory.add(bake(b))
}
const glazing: THREE.Object3D[] = [
  box(3.5, 2.55, 0.03, pane, CELL, 1.85, 0.65),
  box(0.03, 2, 2.7, pane, CELL - 1.8, 2.1, -0.75),
]
glazing.forEach((g) => (g.castShadow = g.receiveShadow = false))
factory.add(...glazing)
const gripper = group(
  cyl(0.1, 0.2, steel, 0, -0.08, 0, "y"),
  box(0.42, 0.07, 0.24, M.ink, 0, -0.2, 0),
  ...[-0.18, 0.18].map((x) => box(0.05, 0.22, 0.2, steel, x, -0.32, 0)),
)
const fore = group(
  cyl(0.2, 0.46, M.ink),
  box(1.15, 0.26, 0.26, orange, 0.55, 0, 0),
  cyl(0.15, 0.36, M.ink, 1.12, 0, 0),
  gripper,
)
gripper.position.x = 1.12
const upper = group(cyl(0.25, 0.56, M.ink), box(0.34, 1.15, 0.3, orange, 0, 0.55, 0), fore)
fore.position.y = 1.12
const waist = group(cyl(0.38, 0.35, orange, 0, 0.17, 0, "y"), box(0.5, 0.45, 0.5, orange, 0, 0.45, 0), upper)
upper.position.y = 0.6
waist.position.set(CELL + 0.35, 0.75, -1.35)
waist.scale.setScalar(1.2)
factory.add(waist, cyl(0.46, 0.28, M.ink, CELL + 0.35, 0.62, -1.35, "y"))
export function work(t: number) {
  const c = t - Math.floor(t),
    round = seg(c, 0.2, 0.45) - seg(c, 0.7, 0.95),
    dip = Math.max(1 - Math.abs(c - 0.575) / 0.1, 1 - Math.min(c, 1 - c) / 0.1, 0)
  waist.rotation.y = lerp(0.1, -Math.PI / 2, round)
  upper.rotation.z = lerp(-0.12, -0.42, seg(dip, 0, 1))
  fore.rotation.z = lerp(-0.05, -0.22, seg(dip, 0, 1))
  gripper.rotation.z = -upper.rotation.z - fore.rotation.z
}
const HX = XL + 12.6
factory.add(
  box(13, 0.05, 6.6, M.light, HX, 0.015, -0.1),
  box(13, 4.2, 0.25, M.white, HX, 2.1, -3.35),
  box(13, 0.7, 0.29, M.dark, HX, 0.35, -3.35),
  box(13.2, 0.16, 0.4, M.dark, HX, 4.26, -3.35),
)
for (const x of [-6.35, -2.1, 2.1, 6.35]) factory.add(box(0.28, 4.2, 0.4, M.dark, HX + x, 2.1, -3.3))
{
  const l = lettering("PRODUCTION", 3.7, 0.62, "#3b3290")
  l.position.set(HX - 4.22, 3.15, -3.21)
  signs.push(l)
  factory.add(l)
}
for (const z of [-1.15, 1.05]) factory.add(box(4.6, 0.02, 0.09, M.helmet, END + 1.6, 0.05, z))
{
  const still = factory.children.filter((o) => o !== waist && !glazing.includes(o) && !signs.includes(o))
  const at = factory.position.z
  factory.position.z = 0
  factory.add(bake(group(...still)))
  factory.position.z = at
}
scene.add(factory)
