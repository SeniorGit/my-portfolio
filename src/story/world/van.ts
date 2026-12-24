import * as THREE from "three"
import { track } from "../timeline"
import type { Stops } from "../timeline"
import { bake, box, cyl, group, FONT } from "./kit"
import { lit, M } from "./stage"

export const kerb = lit("#ffffff"),
  glassMat = lit("#22303f"),
  lampMat = lit("#fff3c4")
const seam = lit("#c9d2da"),
  pillar = lit("#3b4b5b")
const TEAL = "#019cc2",
  ORANGE = "#f5a623"
export const teal = lit(TEAL),
  orange = lit(ORANGE)

const ROOF: Stops = [
  [-2.66, 1.96],
  [-2.62, 2.1],
  [-2.52, 2.21],
  [-2.3, 2.27],
  [-0.6, 2.31],
  [0.5, 2.28],
  [0.95, 2.18],
  [1.22, 2.04],
  [1.4, 1.9],
  [2.14, 1.16],
  [2.36, 1.07],
  [2.54, 0.97],
  [2.63, 0.84],
  [2.66, 0.7],
]
const FLOOR = 0.34
const half = (x: number, y: number) =>
  track(x, [
    [-2.66, 0.84],
    [-2.62, 0.91],
    [-2.56, 0.94],
    [1.95, 0.94],
    [2.3, 0.89],
    [2.54, 0.8],
    [2.66, 0.68],
  ]) *
  (1 - 0.1 * Math.max(0, (y - 1.1) / 1.2))

const shellGeo = () => {
  const xs = ROOF.flatMap(([x], i) => (i ? [(ROOF[i - 1][0] + x) / 2, x] : [x]))
  const pos: number[] = [],
    index: number[] = []
  let ring = 0
  for (const x of xs) {
    const top = track(x, ROOF),
      r = x > 1.2 ? 0.1 : 0.2
    const right: number[][] = [FLOOR, 0.6, 0.85, 1.1, 1.4].filter((y) => y < top - r).map((y) => [half(x, y), y])
    while (right.length < 5) right.push([half(x, top - r), top - r])
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * (Math.PI / 2)
      right.push([half(x, top - r) - r * (1 - Math.cos(a)), top - r + r * Math.sin(a)])
    }
    const all = [...right, ...right.map(([z, y]) => [-z, y]).reverse()]
    ring = all.length
    for (const [z, y] of all) pos.push(x, y, z)
  }
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j,
        b = i * ring + ((j + 1) % ring)
      index.push(a, a + ring, b, b, a + ring, b + ring)
    }
  const last = (xs.length - 1) * ring
  for (let j = 1; j < ring - 1; j++) index.push(0, j, j + 1, last, last + j + 1, last + j)
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
const decal = (pts: number[][], k: number, mat: THREE.Material, lift = 0.012) => {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))))
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, k * (half(p.getX(i), p.getY(i)) + lift))
  if (k < 0) g.index!.array.reverse()
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, mat)
  m.receiveShadow = true
  return m
}
const rect = (x0: number, x1: number, y0: number, y1: number) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]
const WHEELS = [-1.4, 1.71],
  DOOR = [-0.42, 0.84]

export const van = (withDoor: boolean) => {
  const shell = new THREE.Mesh(shellGeo(), kerb)
  shell.castShadow = shell.receiveShadow = true
  const g = group(shell)
  for (const k of [-1, 1]) {
    g.add(
      decal(
        [
          [-2.42, 1.24],
          [0.84, 1.24],
          [0.84, 1.84],
          [-2.3, 1.84],
          [-2.4, 1.76],
        ],
        k,
        glassMat,
      ),
      decal(
        [
          [0.98, 1.24],
          [1.9, 1.24],
          [1.4, 1.74],
          [1.26, 1.82],
          [0.98, 1.82],
        ],
        k,
        glassMat,
      ),
      decal(rect(-0.47, -0.42, 1.24, 1.84), k, pillar, 0.016),
      decal(rect(-1.5, -1.46, 1.24, 1.84), k, pillar, 0.016),
      decal(rect(0.9, 0.92, 0.42, 1.95), k, seam),
      decal(rect(1.93, 1.95, 0.8, 1.2), k, seam),
      decal(rect(-2.4, -0.42, 1.13, 1.15), k, seam),
      decal(rect(1.0, 1.16, 1.06, 1.1), k, M.ink, 0.02),
      decal(
        [
          [1.2, 0.36],
          [0.84, 0.54],
          [-0.42, 0.58],
          [-1.2, 0.68],
          [-2, 0.88],
          [-2.55, 1.1],
          [-2.55, 0.36],
        ],
        k,
        teal,
      ),
      decal(
        [
          [-0.5, 0.36],
          [-0.76, 0.36],
          [-1.1, 0.56],
          [-1.7, 0.76],
          [-2.55, 1.0],
          [-2.55, 1.12],
          [-1.7, 0.88],
          [-1.02, 0.68],
        ],
        k,
        orange,
        0.018,
      ),
      box(0.1, 0.26, 0.16, M.ink, 1.78, 1.32, k * 1.02),
      box(0.1, 0.19, 0.32, lampMat, 2.52, 0.9, k * 0.64),
      box(0.06, 0.09, 0.16, lampMat, 2.63, 0.5, k * 0.55),
      box(0.06, 0.62, 0.12, M.red, -2.65, 1.2, k * 0.76),
    )
    for (const x of WHEELS) g.add(cyl(0.43, 0.04, M.ink, x, 0.38, k * 0.935))
  }
  const slope = Math.atan2(1.9 - 1.16, 2.14 - 1.4)
  const screen = box(0.98, 0.02, 1.52, glassMat, 1.77, 1.535, 0)
  screen.rotation.z = -slope
  g.add(
    screen,
    box(0.04, 0.6, 1.36, glassMat, -2.655, 1.55, 0),
    box(0.05, 0.13, 0.86, M.ink, 2.645, 0.83, 0),
    box(0.05, 0.03, 0.9, M.white, 2.665, 0.84, 0),
    box(0.05, 0.16, 0.8, M.ink, 2.655, 0.5, 0),
    box(0.03, 0.13, 0.42, M.white, 2.69, 0.66, 0),
    box(0.06, 0.1, 1.5, seam, -2.67, 0.46, 0),
  )
  const wh: THREE.Group[] = []
  for (const x of WHEELS)
    for (const z of [-0.84, 0.84]) {
      const w = group(cyl(0.35, 0.26, M.ink), cyl(0.21, 0.28, M.sack), box(0.4, 0.07, 0.29, M.ink))
      w.position.set(x, 0.35, z)
      wh.push(w)
      g.add(w)
    }
  let door: THREE.Group | null = null
  if (withDoor) {
    const [a, b] = DOOR
    g.add(decal(rect(a, b, 0.42, 1.1), -1, M.ink, 0.02), decal(rect(a, b, 1.1, 1.93), -1, M.ink, 0.02))
    door = group(
      decal(rect(a, b, 0.42, 1.1), -1, kerb, 0.03),
      decal(rect(a, b, 1.1, 1.93), -1, kerb, 0.03),
      decal(rect(a + 0.05, b - 0.04, 1.24, 1.84), -1, glassMat, 0.036),
      decal(
        [
          [a, 0.42],
          [b, 0.42],
          [b, 0.54],
          [a, 0.58],
        ],
        -1,
        teal,
        0.036,
      ),
      box(0.18, 0.04, 0.03, M.ink, 0.68, 1.12, -0.98),
    )
    g.add(door)
  }
  g.userData = { wheels: wh, door }
  return g
}
const logo = (w: number) => {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = 340
  const g = c.getContext("2d")!
  g.font = `800 330px ${FONT}`
  g.fillStyle = TEAL
  const left = (1024 - g.measureText("kadou").width) / 2,
    o = left + g.measureText("kad").width + g.measureText("o").width / 2
  g.fillText("kadou", left, 310)
  g.fillStyle = ORANGE
  g.fillRect(o - 80, 60, 160, 38)
  g.beginPath()
  g.arc(o, 222, 24, 0, Math.PI * 2)
  g.fill()
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, (w * 340) / 1024),
    new THREE.MeshBasicMaterial({ map, transparent: true }),
  )
}
const letters = (g: THREE.Group) => {
  for (const k of [-1, 1]) {
    const l = logo(1.24)
    l.position.set(-1.12, 0.97, k * 0.97)
    l.rotation.y = k < 0 ? Math.PI : 0
    g.add(l)
  }
  const f = logo(0.62)
  f.geometry.rotateX(-1.18).rotateY(Math.PI / 2)
  f.position.set(2.27, 1.13, 0)
  g.add(f)
}
export const hero = van(true)
letters(hero)
export const pattern = bake(van(false))
letters(pattern)
