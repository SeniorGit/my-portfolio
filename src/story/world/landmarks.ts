import * as THREE from "three"
import { lerp } from "../timeline"
import { bake, ball, box, cyl, group } from "./kit"
import { lit, M, tagFor } from "./stage"
import { at } from "./map"
import { city } from "./street"

const stone = lit("#fbf7ee"),
  gold = lit("#ffc52b"),
  tile = lit("#c2553a"),
  shutter = lit("#2f6b57"),
  grass = lit("#6fbf73"),
  water = lit("#6cc3ea"),
  bronze = lit("#4d5a55"),
  steel = lit("#e9eef2")

const taper = (r0: number, r1: number, h: number, mat: THREE.Material, y: number) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1 * Math.SQRT2, r0 * Math.SQRT2, h, 4).rotateY(Math.PI / 4), mat)
  m.position.y = y + h / 2
  m.castShadow = m.receiveShadow = true
  return m
}
const ring = (inner: number, outer: number, y0: number, y1: number, mat: THREE.Material) => {
  const g = new THREE.LatheGeometry(
    [
      [inner, y0],
      [outer, y1],
      [outer, y1 + 0.5],
      [inner, y0 + 0.5],
      [inner, y0],
    ].map(([a, b]) => new THREE.Vector2(a, b)),
    56,
  )
  const m = new THREE.Mesh(g, mat)
  m.castShadow = m.receiveShadow = true
  return m
}

const monas = () => {
  const g = group(
    box(15, 0.2, 15, grass, 0, 0.1, 0),
    box(15.2, 0.12, 2.4, stone, 0, 0.18, 0),
    box(2.4, 0.12, 15.2, stone, 0, 0.18, 0),
    box(7, 0.5, 7, stone, 0, 0.35, 0),
    taper(1, 1, 1.8, stone, 0.6),
    taper(1.3, 3.4, 1.7, stone, 2),
    box(7, 0.35, 7, M.white, 0, 3.8, 0),
    taper(0.95, 0.42, 13, stone, 3.9),
    taper(0.5, 0.95, 0.6, stone, 16.8),
    ball(0.8, 1.05, 0.8, gold, 0, 18.1, 0),
  )
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.5, 16), gold)
  tip.position.set(0.1, 19.3, 0)
  g.add(tip)
  return g
}

const roundabout = () => {
  const g = group(
    cyl(7.6, 0.5, stone, 0, 0.25, 0, "y"),
    cyl(6.9, 0.52, water, 0, 0.28, 0, "y"),
    cyl(3, 0.9, stone, 0, 0.45, 0, "y"),
    cyl(1.9, 1.3, stone, 0, 0.65, 0, "y"),
    box(0.55, 9.5, 0.9, stone, 0, 5.4, 0.85),
    box(0.55, 9.5, 0.9, stone, 0, 5.4, -0.85),
    box(1.3, 0.35, 3, stone, 0, 10.2, 0),
  )
  for (const z of [-0.55, 0.55]) {
    g.add(cyl(0.3, 1.7, bronze, 0, 11.5, z, "y"), ball(0.27, 0.32, 0.27, bronze, 0, 12.75, z))
    const arm = cyl(0.1, 1.5, bronze, 0.45, 12.9, z * 1.6)
    arm.geometry.rotateX(Math.PI / 2)
    arm.rotation.z = -0.55
    g.add(arm)
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2,
      jet = new THREE.Mesh(new THREE.ConeGeometry(0.17, 1.9, 8), M.white)
    jet.position.set(Math.cos(a) * 5, 1.4, Math.sin(a) * 5)
    g.add(jet)
  }
  return g
}

const stadium = () => {
  const g = group(
    ring(6.6, 9.4, 1, 3.6, stone),
    ring(6.9, 11.4, 6.6, 5.4, steel),
    ring(10.6, 11, 0, 0, stone),
    cyl(6.7, 0.3, grass, 0, 0.15, 0, "y"),
    box(8.6, 0.04, 0.16, M.white, 0, 0.33, 0),
    box(0.16, 0.04, 6, M.white, 0, 0.33, 0),
    ring(1.3, 1.5, 0.25, 0.25, M.white),
  )
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2
    g.add(cyl(0.2, 5.3, M.white, Math.cos(a) * 10.6, 2.65, Math.sin(a) * 10.6, "y"))
    if (i % 2) g.add(box(0.7, 2.6, 0.7, tile, Math.cos(a) * 9.4, 1.3, Math.sin(a) * 9.4))
  }
  g.scale.z = 0.82
  return g
}

const oldTown = () => {
  const hip = taper(1, 0.55, 2.6, tile, 5.4)
  hip.scale.set(3.4, 1, 8.9)
  const g = group(
    box(14, 0.14, 22, stone, 3, 0.07, 0),
    box(5.6, 5.4, 17, M.white, 0, 2.7, 0),
    hip,
    box(1.6, 6.2, 4.6, M.white, 2.7, 3.1, 0),
    taper(1.2, 0.7, 1.4, tile, 7.6),
    cyl(0.85, 1.7, M.white, 0, 9.6, 0, "y"),
    ball(0.95, 0.85, 0.95, shutter, 0, 10.5, 0),
    cyl(0.06, 1.4, M.ink, 0, 11.8, 0, "y"),
    box(0.1, 2.3, 1.2, shutter, 3.52, 1.2, 0),
  )
  const gable = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.7, 1.9, 3).rotateX(Math.PI / 2), tile)
  gable.rotation.y = Math.PI / 2
  gable.scale.y = 0.55
  gable.position.set(2.6, 6.9, 0)
  g.add(gable)
  for (let i = -4; i <= 4; i++)
    for (const y of [1.5, 3.9])
      if (Math.abs(i) > 1 || y > 2)
        g.add(box(0.1, 1.3, 0.75, shutter, Math.abs(i) > 1 ? 2.82 : 3.52, y, i * (Math.abs(i) > 1 ? 1.85 : 1.4)))
  for (const x of [-1.6, 0, 1.6]) for (const y of [1.5, 3.9]) g.add(box(0.75, 1.3, 0.1, shutter, x, y, 8.52))
  return g
}

const wheel = () => {
  const g = group(box(7, 0.4, 3.4, stone, 0, 0.2, 0), cyl(0.6, 1.8, M.vest, 0, 7, 0))
  const rim = (z: number) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.24, 8, 48), steel)
    m.position.set(0, 7, z)
    m.castShadow = true
    return m
  }
  g.add(rim(0.6), rim(-0.6))
  const paints = [M.vest, gold, M.drum, M.leaf]
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const spoke = box(5.6, 0.12, 0.12, steel, Math.cos(a) * 2.8, 7 + Math.sin(a) * 2.8, 0)
    spoke.rotation.z = a
    g.add(spoke, box(1.1, 1.1, 1.1, paints[i % 4], Math.cos(a) * 5.6, 7 + Math.sin(a) * 5.6 - 0.2, 0))
  }
  for (const k of [-1, 1]) {
    const leg = box(0.4, 7.6, 0.4, M.white, k * 1.5, 3.6, 1.2)
    leg.rotation.z = k * 0.4
    g.add(leg)
  }
  return g
}

const thatch = new THREE.MeshLambertMaterial({ color: "#7d5236", side: THREE.DoubleSide }),
  carved = lit("#b8392b"),
  timber = lit("#7a4a2c")
const saddle = (half: number, w: number, eave: number, ridge: number, horn: number) => {
  const N = 20,
    pos: number[] = [],
    idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1,
      up = horn * Math.abs(t) ** 2.6,
      out = 1 + 0.16 * t * t
    const top = ridge + up,
      low = eave + up * 0.32,
      z = w * (1 - 0.2 * t * t)
    pos.push(half * t, low, -z, half * t * (1 + out) * 0.5, lerp(low, top, 0.42), -z * 0.45, half * t * out, top, 0)
    pos.push(half * t * (1 + out) * 0.5, lerp(low, top, 0.42), z * 0.45, half * t, low, z)
    if (i < N)
      for (let k = 0; k < 4; k++) {
        const a = i * 5 + k
        idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5)
      }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new THREE.Mesh(g, thatch)
  m.castShadow = true
  const r = group(m)
  for (const k of [-1, 1]) {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.16, 2, 8), gold)
    spire.position.set(k * half * 1.18, ridge + horn + 0.7, 0)
    spire.rotation.z = -k * 0.25
    r.add(spire)
    const gable = new THREE.Mesh(
      new THREE.ExtrudeGeometry(
        new THREE.Shape([
          new THREE.Vector2(-w * 0.72, 0),
          new THREE.Vector2(w * 0.72, 0),
          new THREE.Vector2(0, (ridge - eave + horn * 0.6) * 0.92),
        ]),
        { depth: 0.2, bevelEnabled: false },
      ).rotateY(Math.PI / 2),
      carved,
    )
    gable.position.set(k * half * 0.93 - 0.1, eave + horn * 0.26, 0)
    r.add(gable)
  }
  return r
}
const house = () => {
  const g = group(
    box(23, 0.3, 17, grass, 0, 0.15, 2),
    box(4, 0.1, 9, stone, 0, 0.33, 6),
    box(16, 0.1, 2.2, stone, 0, 0.33, 6),
    box(14.6, 0.35, 5, gold, 0, 1.75, -1.5),
    box(14, 2.6, 4.4, timber, 0, 3.1, -1.5),
    box(14.1, 0.5, 4.5, carved, 0, 2.2, -1.5),
    box(14.1, 0.28, 4.5, gold, 0, 4.2, -1.5),
  )
  for (let i = -5; i <= 5; i++) {
    if (Math.abs(i) > 1)
      g.add(box(0.75, 1.15, 0.12, carved, i * 1.27, 3.25, 0.75), box(0.55, 0.9, 0.14, gold, i * 1.27, 3.25, 0.77))
    for (const z of [0.6, -3.5]) g.add(cyl(0.2, 1.5, timber, i * 1.3, 0.95, z, "y"))
  }
  const roofs = [saddle(8, 3.5, 4.1, 6.3, 3.6), saddle(5.4, 3.1, 4.9, 7.1, 2.9), saddle(2.9, 2.7, 5.7, 7.9, 2.2)]
  roofs.forEach((r) => (r.position.z = -1.5))
  const porch = saddle(2.6, 2.3, 3.9, 5.9, 2.4)
  porch.rotation.y = Math.PI / 2
  porch.position.z = 1.6
  g.add(...roofs, porch, box(3, 2.2, 2.6, carved, 0, 2.9, 1.6), box(1.2, 1.7, 0.12, M.ink, 0, 2.7, 2.94))
  for (let i = 0; i < 5; i++) g.add(box(2, 0.3, 0.45, gold, 0, 1.6 - i * 0.3, 3.2 + i * 0.42))
  for (const x of [-7.6, 7.6]) {
    const barn = group(
      box(2, 2.2, 1.9, carved, 0, 2.6, 0),
      box(2.1, 0.25, 2, gold, 0, 1.6, 0),
      ...[-0.8, 0.8].flatMap((a) => [-0.7, 0.7].map((b) => cyl(0.14, 1.5, timber, a, 0.95, b, "y"))),
      saddle(1.7, 1.5, 3.5, 4.9, 1.7),
    )
    barn.position.set(x, 0, 6.6)
    g.add(barn)
  }
  for (const [x, z] of [
    [-10.3, -4],
    [10.3, -4],
    [-10.4, 1.6],
    [10.4, 1.6],
    [-4.4, 8.8],
    [4.4, 8.8],
  ])
    g.add(cyl(0.18, 1.6, timber, x, 1, z, "y"), ball(1.15, 1.25, 1.15, shutter, x, 2.5, z))
  return g
}

const place = (
  label: string,
  shape: THREE.Group,
  street: [number, number] | null,
  onMap: number[],
  small: number,
  front: number,
  quiet = false,
) => {
  const g = bake(shape)
  city.add(g)
  return {
    g,
    street,
    onMap,
    small,
    front,
    end: new THREE.Vector3(),
    quiet,
    el: tagFor(label, "place icon"),
  }
}
const [mx, mz] = at(-6.1754, 106.8272),
  [ax, az] = at(-6.127, 106.845),
  [tx, tz] = at(-6.302, 106.895)
export const landmarks = [
  place("Kota Tua", oldTown(), [-20, 42], [-14, -51], 0.8, 8),
  place("Monas", monas(), [-21, 88], [mx + 10, mz - 1], 0.9, 7.5, true),
  place("Bundaran HI", roundabout(), [-19, 124], [-25, -13], 0.85, 7.5, true),
  place("GBK", stadium(), [-24, 169], [-34, 13], 0.75, 9),
  place("Ancol", wheel(), null, [ax, az], 1.15, 4, true),
  place("Taman Mini", house(), null, [tx + 3, tz], 1.05, 10.5),
]
