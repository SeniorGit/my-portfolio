import * as THREE from "three"
import { lerp, quarter, seg } from "../timeline"
import { sky, M, cam, tagFor } from "./stage"
import { hero, pattern } from "./van"
import { onAvenue, ridden, shapeAvenue, squash } from "./avenue"
import { car, carPaint, roll } from "./cars"
import { setSignal } from "./signal"
import { landmarks } from "./landmarks"
import { at, map, landMat, suburb, beyond, wayMat, riverMat, blocks } from "./map"
import { walkIn } from "./passenger"
import { city, pave, tar, paint, LANES, PICK, STOP, gate, decor, towers } from "./street"

type Way = "s" | "e" | "w"
const TRIPS: [string, number, number, number, number, Way, string][] = [
  ["SCBD", -6.2265, 106.809, 0, 0, "s", ""],
  ["Cilandak", -6.291, 106.8, 1, 0, "s", "l"],
  ["Rawa Buaya", -6.155, 106.727, 2, 0, "w", "opt"],
  ["JGC", -6.176, 106.95, 0, 1, "e", "l"],
  ["Depok", -6.397, 106.826, 1, 1, "s", ""],
  ["Puri Indah", -6.188, 106.735, 2, 1, "w", "opt"],
  ["Kelapa Gading", -6.157, 106.908, 0, 2, "e", "l opt"],
  ["Bekasi", -6.243, 106.992, 1, 2, "s", "l"],
  ["PIK", -6.112, 106.745, 2, 2, "w", ""],
  ["Sunter", -6.137, 106.872, 0, 3, "e", ""],
  ["Cawang", -6.246, 106.87, 1, 3, "s", "opt"],
  ["Bintaro", -6.283, 106.722, 2, 3, "w", "l"],
]
const VIA: Record<string, number[]> = {
  PIK: [-34, -34],
  Sunter: [30, -26],
  "Kelapa Gading": [44, -14],
}
const around = (x: number, z: number, r: number, side: 1 | -1) => [
  ...Array.from({ length: 13 }, (_, i) => {
    const [aside, on] = quarter(i / 12)
    return [x + side * r * aside, z + r * on]
  }),
  [x + side * (r + 3), z + r],
]
const routeMat = new THREE.MeshBasicMaterial({ color: "#007fa3", transparent: true })
export const fleet = TRIPS.map(([label, lat, lon, lane, row, way, cls], i) => {
  const x = LANES[lane],
    z = STOP - row * 6.4,
    end = at(lat, lon)
  const turn = {
    s: [
      [x, -7],
      [x, 4],
      [x + (end[0] - x) * 0.12, 13],
    ],
    e: around(x, -2.3 - 5.2, 5.2, 1),
    w: around(x, 2.3 - 7.6, 7.6, -1),
  }[way]
  const curve = new THREE.CatmullRomCurve3(
    [[x, z], ...turn, ...(VIA[label] ? [VIA[label]] : []), end].map(([a, b]) => new THREE.Vector3(a, 0, b)),
    false,
    "centripetal",
  )
  curve.arcLengthDivisions = 400
  const body = i ? pattern.clone() : hero
  body.rotation.order = "YXZ"
  city.add(body)
  const line = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.62, 6).scale(1, 0.05, 1), routeMat)
  line.position.y = 0.09
  city.add(line)
  return {
    x,
    z,
    row,
    lane,
    way,
    curve,
    body,
    line,
    el: tagFor(label, "place " + cls),
    end: new THREE.Vector3(900 + end[0], 0, end[1]),
  }
})
export const here = new THREE.Vector3(),
  ahead = new THREE.Vector3(),
  white = new THREE.Color("#ffffff"),
  by = new THREE.Vector3()

const RIDE_FROM = STOP + 44 * seg(0.7, 0.68, 0.785)

function axle(curve: THREE.CatmullRomCurve3, len: number, d: number, out: THREE.Vector3) {
  const over = d < 0 ? d : Math.max(0, d - len)
  curve.getPointAt(Math.min(1, Math.max(0, d / len)), out)
  if (over) out.addScaledVector(curve.getTangentAt(d < 0 ? 0 : 1, edge), over)
}
const edge = new THREE.Vector3()
const crossing = (
  [
    ["mpv", carPaint.silver, 0.6, 0.64, 2.3, -1],
    ["sedan", carPaint.blue, 0.612, 0.652, -2.3, 1],
    ["mpv", carPaint.white, 0.626, 0.664, 2.3, -1],
    ["sedan", carPaint.red, 0.634, 0.67, -2.3, 1],
  ] as const
).map(([kind, paint, from, to, z, way]) => {
  const c = car(kind, paint)
  c.position.z = z
  city.add(c)
  return { c, from, to, way }
})

export function street(p: number, zoom: number, ride: number, view: number) {
  const melt = seg(zoom, 0, 0.75),
    gone = ridden(ride)
  const vz = -70 + (PICK + 70) * seg(p, 0.305, 0.472) + (STOP - PICK) * seg(p, 0.558, 0.628)
  const green = p > 0.678,
    amber = p > 0.67 && !green
  setSignal(green ? 2 : amber ? 1 : 0, green ? Math.round(30 - 12 * ride) : Math.max(0, Math.ceil((0.67 - p) * 320)))
  for (const { c, from, to, way } of crossing) {
    const t = (p - from) / (to - from)
    c.visible = t > 0 && t < 1
    if (c.visible) roll(c, way * (-46 + 92 * t), way)
  }
  const size = lerp(1, Math.max(1, (cam.top - cam.bottom) / (cam.top > cam.right ? 92 : 72)), zoom)
  fleet.forEach((f, i) => {
    const len = f.curve.getLength(),
      along = 44 * seg(p, 0.68, 0.785) + (len - 44) * seg(p, 0.752, 0.852),
      go = Math.min(1, (f.way === "s" ? along : Math.max(along, 44 * Math.min(1, ride * 2.2))) / len)
    f.body.visible = !i || p > 0.56
    if (go > 0) {
      axle(f.curve, len, go * len - 1.55, here)
      axle(f.curve, len, go * len + 1.55, ahead)
      const yaw = Math.atan2(here.z - ahead.z, ahead.x - here.x)
      f.curve.getTangentAt(Math.min(go, 0.995), by)
      const bent = Math.sin(Math.atan2(here.z - ahead.z, ahead.x - here.x) - Math.atan2(-by.z, by.x))
      here.lerp(ahead, 0.5)
      f.body.position.copy(here)
      f.body.rotation.set(Math.max(-0.05, Math.min(0.05, bent * 0.5)) * (1 - zoom), yaw, 0)
      if (f.way === "s" && ride > 0 && melt < 1) {
        const turn = onAvenue(f.lane, f.row, RIDE_FROM - f.row * 6.4, gone, by)
        by.z *= squash(melt)
        f.body.position.lerpVectors(by, here, melt)
        f.body.rotation.y = lerp(turn, f.body.rotation.y, melt)
      }
    } else {
      f.body.position.set(f.x, 0, i ? f.z - 72 * (1 - seg(p, 0.565 + f.row * 0.012, 0.632 + f.row * 0.011)) : vz)
      f.body.rotation.y = -Math.PI / 2
    }
    const slide = f.way === "s" && f.lane === 1 && ride > 0 ? 1 - seg(melt, 0, 0.1) + seg(melt, 0.6, 0.9) : 1
    f.body.scale.setScalar(size * Math.max(0.001, slide))
    f.line.visible = zoom > 0.3
    f.line.geometry.setDrawRange(0, Math.floor(160 * go) * 36)
  })
  hero.userData.wheels.forEach((w: THREE.Group) => (w.rotation.z = -(vz + gone + seg(p, 0.68, 0.845) * 60) / 0.35))
  const open = seg(p, 0.476, 0.492) * (1 - seg(p, 0.537, 0.552)),
    door = hero.userData.door
  door.position.set(-1.3 * open, 0, -0.05 * Math.min(1, open * 6))

  walkIn(p)

  const flat = seg(zoom, 0.35, 0.8)
  pave.color.copy(M.light.color).lerp(M.road.color, flat)
  tar.color.copy(M.road.color).multiplyScalar(1 - 0.06 * flat)
  paint.color.copy(M.light.color).lerp(tar.color, flat)
  towers.forEach((t) => t.scale.setScalar(Math.max(0.001, 1 - seg(melt, 0.05, 0.4))))
  const up = 1 - seg(melt, 0.02, 0.3)
  decor.visible = up > 0.01
  decor.scale.y = Math.max(0.01, up)
  map.visible = zoom > 0
  gate.scale.y = Math.max(0.001, 1 - seg(zoom, 0.08, 0.4))
  gate.visible = zoom < 0.4
  landMat.color.copy(sky)
  suburb.color.copy(sky).lerp(white, 0.28)
  beyond.color.copy(sky).lerp(white, 0.5 * seg(zoom, 0.3, 0.7))
  wayMat.color.copy(M.road.color).multiplyScalar(0.94)
  wayMat.opacity = riverMat.opacity = seg(zoom, 0.15, 0.5)
  routeMat.opacity = seg(zoom, 0.35, 0.7)
  blocks.scale.y = Math.max(0.001, seg(zoom, 0.1, 0.6))

  shapeAvenue(melt)
  const grow = Math.min(1.7, Math.max(1, view / 236))
  for (const q of landmarks) {
    const [x, z] = q.street ?? q.onMap,
      from = q.street ? 1 : 0.001,
      scale = lerp(from, q.small * grow, melt)
    q.g.visible = q.street ? ride > 0 || zoom > 0 || p > 0.6 : melt > 0.01
    q.g.position.set(lerp(x, q.onMap[0], melt), 0, lerp(z * (q.street ? squash(melt) : 1), q.onMap[1], melt))
    q.g.scale.setScalar(scale)
    if (q.street) q.g.rotation.y = (-Math.PI / 2) * melt
    q.end.set(
      900 + q.g.position.x + q.front * scale * 0.7 * (1 - melt),
      0,
      q.g.position.z + q.front * scale * lerp(0.7, 1, melt),
    )
  }
}
