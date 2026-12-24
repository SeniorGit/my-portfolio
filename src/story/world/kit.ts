import * as THREE from "three"

export const FONT = '"Geist Variable",sans-serif'

const solid = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
  const m = new THREE.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
export const box = (w: number, h: number, d: number, mat: THREE.Material, x = 0, y = 0, z = 0) =>
  solid(new THREE.BoxGeometry(w, h, d), mat, x, y, z)
export const cyl = (r: number, len: number, mat: THREE.Material, x = 0, y = 0, z = 0, axis: "x" | "y" | "z" = "z") => {
  const g = new THREE.CylinderGeometry(r, r, len, 28)
  if (axis === "z") g.rotateX(Math.PI / 2)
  if (axis === "x") g.rotateZ(Math.PI / 2)
  return solid(g, mat, x, y, z)
}
export const slab = (points: number[][], depth: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([a, b]) => new THREE.Vector2(a, b))), {
    depth,
    bevelEnabled: false,
  })
  g.rotateX(Math.PI / 2)
  return solid(g, mat, x, y, z)
}
export const group = (...children: THREE.Object3D[]) => {
  const g = new THREE.Group()
  if (children.length) g.add(...children)
  return g
}

export function lettering(text: string, w: number, h: number, color: string) {
  const c = document.createElement("canvas")
  c.width = 1024
  c.height = Math.round((1024 * h) / w)
  const g = c.getContext("2d")!
  g.fillStyle = color
  g.textAlign = "center"
  g.textBaseline = "middle"
  g.font = `900 100px ${FONT}`
  g.font = `900 ${Math.floor(Math.min(c.height, 98000 / g.measureText(text).width))}px ${FONT}`
  g.fillText(text, 512, c.height * 0.53)
  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true }))
}

const SPHERES = [8, 14, 24, 40].map((n) => new THREE.SphereGeometry(1, n, Math.round(n * 0.62)))
export const ball = (rx: number, ry: number, rz: number, mat: THREE.Material, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(SPHERES[[0.12, 0.7, 3].filter((r) => Math.max(rx, ry, rz) > r).length], mat)
  m.scale.set(rx, ry, rz)
  m.position.set(x, y, z)
  m.castShadow = true
  return m
}

export const live = <T extends THREE.Material>(mat: T) => {
  mat.userData.live = true
  return mat
}
const PAINTED = new THREE.MeshLambertMaterial({ vertexColors: true })
const plain = (m: THREE.Material): m is THREE.MeshLambertMaterial =>
  m instanceof THREE.MeshLambertMaterial && !m.userData.live && !m.transparent && !m.map && m.side === THREE.FrontSide
export const bake = (src: THREE.Group) => {
  src.updateMatrixWorld(true)
  const by = new Map<THREE.Material, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>()
  src.traverse((o) => {
    const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>
    if (!m.isMesh) return
    const key = plain(m.material) ? PAINTED : m.material,
      list = by.get(key)
    if (list) list.push(m)
    else by.set(key, [m])
  })
  const turn = new THREE.Matrix3()
  return group(
    ...[...by].map(([mat, list]) => {
      let verts = 0,
        corners = 0
      for (const { geometry: g } of list) {
        verts += g.attributes.position.count
        corners += g.index ? g.index.count : g.attributes.position.count
      }
      const pos = new Float32Array(verts * 3),
        nor = new Float32Array(verts * 3),
        uv = new Float32Array(verts * 2),
        tint = mat === PAINTED ? new Float32Array(verts * 3) : null,
        idx = verts > 65535 ? new Uint32Array(corners) : new Uint16Array(corners)
      let v = 0,
        c = 0
      for (const { geometry: g, matrixWorld, material } of list) {
        const p = g.attributes.position.array,
          n = g.attributes.normal.array,
          t = g.attributes.uv?.array,
          count = g.attributes.position.count,
          e = matrixWorld.elements,
          r = turn.getNormalMatrix(matrixWorld).elements,
          flip = matrixWorld.determinant() < 0
        for (let q = 0; q < count; q++) {
          const a = q * 3,
            o = (v + q) * 3
          const x = p[a],
            y = p[a + 1],
            z = p[a + 2]
          pos[o] = e[0] * x + e[4] * y + e[8] * z + e[12]
          pos[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]
          pos[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]
          const nx = r[0] * n[a] + r[3] * n[a + 1] + r[6] * n[a + 2],
            ny = r[1] * n[a] + r[4] * n[a + 1] + r[7] * n[a + 2],
            nz = r[2] * n[a] + r[5] * n[a + 1] + r[8] * n[a + 2],
            len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
          nor[o] = nx / len
          nor[o + 1] = ny / len
          nor[o + 2] = nz / len
        }
        if (t) uv.set(t, v * 2)
        if (tint) {
          const had = g.attributes.color?.array
          if (had) tint.set(had, v * 3)
          else {
            const { r: red, g: green, b: blue } = (material as THREE.MeshLambertMaterial).color
            for (let q = v * 3; q < (v + count) * 3; q += 3) {
              tint[q] = red
              tint[q + 1] = green
              tint[q + 2] = blue
            }
          }
        }
        const from = g.index?.array,
          total = from ? from.length : count
        for (let q = 0; q < total; q++) idx[c + q] = v + (from ? from[q] : q)
        if (flip) for (let q = c; q < c + total; q += 3) [idx[q], idx[q + 1]] = [idx[q + 1], idx[q]]
        v += count
        c += total
      }
      const g = new THREE.BufferGeometry()
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3))
      g.setAttribute("normal", new THREE.BufferAttribute(nor, 3))
      if ((mat as THREE.MeshBasicMaterial).map) g.setAttribute("uv", new THREE.BufferAttribute(uv, 2))
      if (tint) g.setAttribute("color", new THREE.BufferAttribute(tint, 3))
      g.setIndex(new THREE.BufferAttribute(idx, 1))
      const m = new THREE.Mesh(g, mat)
      m.castShadow = m.receiveShadow = true
      return m
    }),
  )
}
