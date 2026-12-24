import * as THREE from "three"
import { lerp, quarter, seg, TURN_LENGTH } from "../timeline"
import { bake, box, group } from "./kit"
import { bench, bin, kerb, lamp, palm, planter, streetTree } from "./roadside"
import { city, crossing, LANES, paint, pave, plane, tar, tower } from "./street"

const RIDE = 190
const CROSS = [66, 145]
const raw = group(),
  high = group()
plane(9, 190, tar, -2.7, 136, 0.01, raw)
for (const z of CROSS) {
  plane(130, 9, tar, -2, z, 0.012, raw)
  crossing(z, raw)
  for (let x = -62; x < 60; x += 4) if (Math.abs(x + 2.7) > 8) plane(1.9, 0.16, paint, x, z, 0.02, raw)
}
for (const x of [-1.35, -4.05])
  for (let z = 44; z < 228; z += 4)
    if (CROSS.every((c) => Math.abs(z - c) > 8.5)) plane(0.16, 1.9, paint, x, z, 0.02, raw)
for (const [a, b] of [
  [41.8, 60],
  [72, 139],
  [151, 230],
])
  raw.add(box(4, 0.16, b - a, pave, 4, 0.08, (a + b) / 2), box(3.4, 0.16, b - a, pave, -9.2, 0.08, (a + b) / 2))
;[
  [-37, 27, 8, 8, 15],
  [-37, 50, 9, 8, 20],
  [-38, 76, 8, 7, 13],
  [-40, 98, 9, 8, 19],
  [-20, 106.5, 7, 6, 13],
  [-35, 114, 8, 8, 22],
  [-35, 133, 9, 7, 14],
  [-42, 154, 8, 7, 16],
  [-45, 176, 8, 9, 20],
  [-17, 196, 8, 8, 20],
  [-29, 203, 9, 9, 30],
  [-17, 208, 8, 8, 24],
  [-30, 216, 9, 9, 22],
  [-17, 220, 8, 8, 15],
].forEach(([x, z, w, d, h], i) => tower(x, z, w, d, h, i, high))
for (const z of [48, 55, 76, 100, 112, 133, 156, 162, 176, 194, 207])
  high.add(z < 140 ? streetTree(-9.8, z) : palm(-9.6, z))
for (const z of [46, 58, 78, 92, 106, 120, 134, 158, 172, 186, 200, 214])
  high.add(z < 140 ? streetTree(4.9, z) : palm(4.8, z))
for (const z of [52, 85, 99, 127, 165, 193]) high.add(planter(5, z), lamp(2.5, z, -1), lamp(-8, z + 7, 1))
for (const z of [82, 113, 179]) high.add(bench(5, z), bin(5, z + 1.8))
for (const [from, to] of [
  [41.8, 60],
  [72, 139],
  [151, 230],
])
  for (const x of [2, -7.5]) kerb(x, from, to, high)
const road = bake(raw),
  skyline = bake(high)
city.add(road, skyline)

export const squash = (melt: number) => 1 - 0.88 * melt
export function shapeAvenue(melt: number) {
  road.visible = melt < 0.97
  road.scale.z = skyline.scale.z = squash(melt)
  const up = 1 - seg(melt, 0, 0.3)
  skyline.visible = up > 0.01
  skyline.scale.y = Math.max(0.01, up)
}

export const ridden = (q: number) => RIDE * lerp(q, seg(q, 0, 1), 0.6)

const LEAVE: Record<number, [number, 1 | -1]> = {
  0: [CROSS[1], -1],
  1: [CROSS[1], 1],
  2: [CROSS[0], 1],
  3: [CROSS[0], 1],
}
export function onAvenue(lane: number, row: number, from: number, d: number, out: THREE.Vector3) {
  const x = LANES[lane],
    z = from + d
  const leave = lane === 1 ? LEAVE[row] : undefined
  if (leave) {
    const [c, side] = leave,
      r = side > 0 ? 4.6 : 6.4,
      start = c - side * 2.3 - r,
      past = z - start,
      arc = r * TURN_LENGTH
    if (past > 0) {
      const [aside, on, a] = quarter(past / arc)
      out.set(x + side * (r * aside + Math.max(0, past - arc)), 0, start + r * on)
      return -Math.PI / 2 + side * a
    }
  }
  out.set(x, 0, z)
  return -Math.PI / 2
}
