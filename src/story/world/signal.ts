import * as THREE from "three"
import { box, cyl, FONT, group } from "./kit"
import { metal, metalLight } from "./roadside"
import { lit, M } from "./stage"

const LAMP = ["#ff3324", "#ffb81f", "#1fdb7c"].map((c) => ({
  on: new THREE.Color(c),
  off: new THREE.Color(c).multiplyScalar(0.2),
  mat: new THREE.MeshBasicMaterial(),
  halo: new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false }),
}))
const digits = document.createElement("canvas")
digits.width = digits.height = 128
const face = new THREE.CanvasTexture(digits)
face.colorSpace = THREE.SRGBColorSpace
const timer = new THREE.MeshBasicMaterial({ map: face })
let shown = ""
export function setSignal(which: number, seconds: number) {
  LAMP.forEach((q, i) => {
    q.mat.color.copy(i === which ? q.on : q.off)
    q.halo.opacity = i === which ? 0.32 : 0
  })
  const text = which + ":" + String(seconds).padStart(2, "0")
  if (text === shown) return
  shown = text
  const g = digits.getContext("2d")!
  g.fillStyle = "#12161d"
  g.fillRect(0, 0, 128, 128)
  g.fillStyle = "#" + LAMP[which].on.getHexString()
  g.font = `800 92px ${FONT}`
  g.textAlign = "center"
  g.textBaseline = "middle"
  g.fillText(text.slice(2), 64, 70)
  face.needsUpdate = true
}
const head = (count: boolean) => {
  const black = lit("#171c24"),
    hood = new THREE.MeshLambertMaterial({ color: "#171c24", side: THREE.DoubleSide })
  const g = group(
    box(1.24, 2.72, 0.05, M.helmet),
    box(1.12, 2.6, 0.09, black),
    box(0.74, 2.3, 0.42, black),
    ...(count ? [box(1.02, 1.02, 0.34, black, 0, 1.92, 0)] : []),
  )
  for (const side of [1, -1]) {
    LAMP.forEach((l, i) => {
      const y = 0.76 - i * 0.76
      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.4, 24, 1, true, Math.PI / 2 - 0.25, Math.PI + 0.5).rotateX(
          Math.PI / 2,
        ),
        hood,
      )
      visor.position.set(0, y, side * 0.4)
      visor.castShadow = true
      const halo = new THREE.Mesh(new THREE.CircleGeometry(0.56, 28), l.halo)
      halo.position.set(0, y, side * 0.62)
      halo.rotation.y = side > 0 ? 0 : Math.PI
      g.add(cyl(0.29, 0.06, l.mat, 0, y, side * 0.22), visor, halo)
    })
    if (!count) continue
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.88), timer)
    t.position.set(0, 1.92, side * 0.18)
    t.rotation.y = side > 0 ? 0 : Math.PI
    g.add(t)
  }
  return g
}
export const signal = (x: number, z: number, reach: number) => {
  const arm = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        [
          [0, 5],
          [-0.1, 6],
          [-0.9, 6.9],
          [-2.4, 7.2],
          [-reach, 7.3],
        ].map(([a, b]) => new THREE.Vector3(a, b, 0)),
      ),
      28,
      0.11,
      10,
    ),
    metal,
  )
  arm.castShadow = true
  const g = group(
    box(0.8, 0.3, 0.8, metalLight, 0, 0.15, 0),
    cyl(0.2, 0.9, metal, 0, 0.6, 0, "y"),
    cyl(0.14, 5, metal, 0, 2.5, 0, "y"),
    arm,
    box(0.24, 0.42, 0.2, M.helmet, 0, 1.35, 0.17),
  )
  const spots: [number, number, boolean][] = [
    [-reach + 0.7, 5.8, false],
    [-reach / 2 + 0.2, 5.8, true],
    [0, 3.35, false],
  ]
  for (const [a, b, count] of spots) {
    const h = head(count)
    h.position.set(a, b - (count ? 0.55 : 0), b < 4 ? 0.32 : 0)
    h.rotation.y = 0.32
    if (b > 4) g.add(cyl(0.05, 0.5, metal, a, 7.05, 0, "y"))
    g.add(h)
  }
  g.position.set(x, 0, z)
  return g
}
