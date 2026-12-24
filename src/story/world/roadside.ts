import * as THREE from "three"
import { ball, box, cyl, group } from "./kit"
import { lit, M } from "./stage"

export const leaf = lit("#3f9d68"),
  leafTop = lit("#5fbb7f"),
  bark = lit("#8a5f3c")
export const metal = lit("#414b5a"),
  metalLight = lit("#c9d1dc"),
  bulb = lit("#fff3c4"),
  pane = new THREE.MeshLambertMaterial({ color: "#cfeaff", transparent: true, opacity: 0.4, depthWrite: false }),
  flower = lit("#ff6f61")

const dice = (x: number, z: number, i: number) =>
  Math.abs(Math.sin(x * 12.9898 + z * 78.233 + i * 37.7) * 43758.5453) % 1

const CLUMPS = [1, 2].map((detail) => new THREE.IcosahedronGeometry(1, detail))
export const tree = (
  x: number,
  z: number,
  h: number,
  mat: THREE.Material = M.dark,
  top = mat,
  trunk: THREE.Material = M.dark,
) => {
  const g = group(cyl(0.05 * h + 0.03, h * 0.8, trunk, 0, h * 0.4, 0, "y"))
  for (const k of [-1, 1]) {
    const branch = cyl(0.035 * h, h * 0.5, trunk, k * h * 0.11, h * 0.72, 0, "y")
    branch.rotation.z = -k * 0.55
    g.add(branch)
  }
  const clump = (r: number, a: number, b: number, c: number, m: THREE.Material) => {
    const q = new THREE.Mesh(CLUMPS[mat === leaf ? 1 : 0], m)
    q.position.set(a, b, c)
    q.scale.set(r, r * 0.86, r)
    q.castShadow = q.receiveShadow = true
    g.add(q)
  }
  const turn = dice(x, z, 0) * 6.28
  clump(h * 0.44, 0, h * 1.02, 0, mat)
  for (let i = 0; i < 4; i++) {
    const a = turn + (i / 4) * 6.28,
      r = h * (0.25 + 0.09 * dice(x, z, i + 1))
    clump(r, Math.cos(a) * h * 0.34, h * (0.86 + 0.16 * dice(x, z, i + 5)), Math.sin(a) * h * 0.34, mat)
  }
  clump(h * 0.3, h * 0.08, h * 1.3, h * 0.06, top)
  g.position.set(x, 0, z)
  return g
}
export const streetTree = (x: number, z: number, h = 2.3) =>
  group(
    box(1.25, 0.1, 1.25, metalLight, x, 0.19, z),
    box(1.02, 0.12, 1.02, bark, x, 0.2, z),
    tree(x, z, h, leaf, leafTop, bark),
  )
export const palm = (x: number, z: number, h = 4.6) => {
  const g = group()
  for (let i = 0; i < 6; i++)
    g.add(cyl(0.17 - i * 0.012, h / 6 + 0.03, bark, 0.035 * i * i * 0.35, (h / 6) * (i + 0.5), 0, "y"))
  const lean = 0.035 * 36 * 0.35
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28 + dice(x, z, 0)
    const frond = group(
      ball(0.85, 0.05, 0.2, i % 2 ? leaf : leafTop, 0.75, 0.1, 0),
      ball(0.6, 0.05, 0.15, leaf, 1.65, -0.28, 0),
    )
    frond.children[1].rotation.z = -0.65
    frond.rotation.y = a
    frond.position.set(lean, h, 0)
    g.add(frond)
  }
  g.add(ball(0.2, 0.18, 0.2, bark, lean, h - 0.05, 0))
  g.position.set(x, 0.16, z)
  return g
}
export const bench = (x: number, z: number) => {
  const g = group()
  for (let i = 0; i < 4; i++) g.add(box(0.13, 0.06, 2.2, M.wood, -0.24 + i * 0.16, 0.5, 0))
  for (let i = 0; i < 3; i++) g.add(box(0.05, 0.13, 2.2, M.wood, 0.36 + i * 0.045, 0.7 + i * 0.18, 0))
  for (const k of [-0.9, 0.9])
    g.add(
      box(0.07, 0.48, 0.08, metal, -0.26, 0.24, k),
      box(0.07, 0.48, 0.08, metal, 0.3, 0.24, k),
      box(0.68, 0.06, 0.08, metal, 0.02, 0.45, k),
      box(0.06, 0.72, 0.08, metal, 0.42, 0.8, k),
      box(0.62, 0.05, 0.1, metal, 0.02, 0.74, k),
      box(0.05, 0.28, 0.08, metal, -0.26, 0.6, k),
    )
  g.position.set(x, 0.16, z)
  return g
}
export const bin = (x: number, z: number) =>
  group(
    cyl(0.24, 0.72, leaf, x, 0.56, z, "y"),
    cyl(0.27, 0.08, metal, x, 0.94, z, "y"),
    cyl(0.25, 0.08, metal, x, 0.22, z, "y"),
    box(0.2, 0.12, 0.5, metal, x, 0.78, z),
  )
export const planter = (x: number, z: number, len = 2.4) => {
  const g = group(box(0.8, 0.42, len, metalLight, 0, 0.21, 0), box(0.66, 0.06, len - 0.14, bark, 0, 0.42, 0))
  for (let i = 0; i < len * 2.4; i++) {
    const q = -len / 2 + 0.3 + i / 2.4
    if (q > len / 2 - 0.25) break
    g.add(ball(0.32, 0.3, 0.3, i % 2 ? leaf : leafTop, 0, 0.6, q))
    g.add(ball(0.07, 0.07, 0.07, i % 3 ? flower : M.helmet, 0.16, 0.83, q + 0.08))
  }
  g.position.set(x, 0.16, z)
  return g
}
export const lamp = (x: number, z: number, dir: number, h = 6.4, along: "x" | "z" = "x") => {
  const arm = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, h - 1, 0),
        new THREE.Vector3(0.12, h - 0.3, 0),
        new THREE.Vector3(0.7, h, 0),
        new THREE.Vector3(1.7, h + 0.05, 0),
      ]),
      14,
      0.065,
      8,
    ),
    metal,
  )
  arm.castShadow = true
  const g = group(
    cyl(0.2, 0.5, metal, 0, 0.25, 0, "y"),
    cyl(0.09, h - 1, metal, 0, (h - 1) / 2, 0, "y"),
    arm,
    box(0.85, 0.12, 0.3, metal, 1.95, h + 0.05, 0),
    box(0.7, 0.05, 0.22, bulb, 1.95, h - 0.03, 0),
  )
  g.rotation.y = along === "x" ? (dir > 0 ? 0 : Math.PI) : (-dir * Math.PI) / 2
  g.position.set(x, 0, z)
  return g
}
export const shelter = (x: number, z: number) => {
  const teal = lit("#019cc2")
  const g = group(
    box(1.9, 0.12, 4.2, teal, -0.1, 2.75, 0),
    box(1.94, 0.07, 4.24, M.white, -0.1, 2.67, 0),
    ...[-1.9, 1.9].flatMap((k) => [box(0.1, 2.6, 0.1, metal, 0.7, 1.4, k), box(0.1, 2.6, 0.1, metal, -0.75, 1.4, k)]),
    box(0.08, 0.08, 3.8, metal, 0.7, 0.55, 0),
  )
  const back = box(0.04, 1.9, 3.7, pane, 0.7, 1.6, 0)
  back.castShadow = false
  g.add(back, bench(0.05, 0))
  g.children[g.children.length - 1].position.y = 0.05
  g.position.set(x, 0.12, z)
  return g
}
export const kerb = (x: number, from: number, to: number, into: THREE.Object3D) => {
  for (let z = from, i = 0; z < to - 0.1; z += 1.3, i++) {
    const len = Math.min(1.3, to - z)
    into.add(box(0.2, 0.2, len, i % 2 ? metal : M.white, x, 0.1, z + len / 2))
  }
}
