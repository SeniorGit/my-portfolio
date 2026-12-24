import * as THREE from "three"
import { group, slab } from "./kit"
import { M, rnd } from "./stage"
import { city } from "./street"

export const at = (lat: number, lon: number) => [(lon - 106.823) * 774, -(lat + 6.2) * 774]
const COAST = [
  [-6.095, 106.689],
  [-6.09, 106.72],
  [-6.1, 106.745],
  [-6.105, 106.775],
  [-6.112, 106.8],
  [-6.122, 106.825],
  [-6.118, 106.85],
  [-6.103, 106.875],
  [-6.1, 106.905],
  [-6.102, 106.935],
  [-6.09, 106.968],
]
const BORDER = [
  [-6.13, 106.973],
  [-6.17, 106.971],
  [-6.2, 106.965],
  [-6.225, 106.955],
  [-6.25, 106.944],
  [-6.28, 106.917],
  [-6.315, 106.912],
  [-6.345, 106.921],
  [-6.368, 106.908],
  [-6.358, 106.88],
  [-6.347, 106.856],
  [-6.355, 106.835],
  [-6.363, 106.805],
  [-6.335, 106.795],
  [-6.318, 106.775],
  [-6.29, 106.76],
  [-6.262, 106.747],
  [-6.24, 106.735],
  [-6.222, 106.72],
  [-6.2, 106.7],
  [-6.165, 106.69],
  [-6.13, 106.687],
]
const EDGE = [...COAST, ...BORDER].map(([lat, lon]) => at(lat, lon))
export const map = group()
city.add(map)
export const seaMat = new THREE.MeshBasicMaterial({ color: "#4c9be0" }),
  landMat = new THREE.MeshBasicMaterial(),
  suburb = new THREE.MeshBasicMaterial(),
  beyond = new THREE.MeshBasicMaterial(),
  wayMat = new THREE.MeshBasicMaterial({ transparent: true }),
  riverMat = new THREE.MeshBasicMaterial({ color: "#4c9be0", transparent: true })
const sheet = (pts: number[][], mat: THREE.Material, y: number) => {
  const m = slab(pts, 0.02, mat, 0, y, 0)
  m.castShadow = m.receiveShadow = false
  map.add(m)
}
{
  const w = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), seaMat)
  w.position.y = -0.4
  map.add(w)
}
sheet(
  [
    [-1200, -62],
    [-140, -78],
    ...COAST.map(([lat, lon]) => at(lat, lon)),
    [150, -70],
    [220, -96],
    [1200, -60],
    [1200, 1200],
    [-1200, 1200],
  ],
  beyond,
  -0.2,
)
sheet(EDGE, landMat, -0.02)
const AROUND = [
  [
    [-6.222, 106.72],
    [-6.24, 106.735],
    [-6.262, 106.747],
    [-6.29, 106.76],
    [-6.318, 106.775],
    [-6.335, 106.795],
    [-6.347, 106.775],
    [-6.352, 106.745],
    [-6.35, 106.71],
    [-6.33, 106.675],
    [-6.29, 106.66],
    [-6.25, 106.668],
    [-6.226, 106.692],
  ],
  [
    [-6.335, 106.795],
    [-6.363, 106.805],
    [-6.355, 106.835],
    [-6.347, 106.856],
    [-6.358, 106.88],
    [-6.368, 106.908],
    [-6.392, 106.905],
    [-6.418, 106.885],
    [-6.436, 106.85],
    [-6.438, 106.81],
    [-6.42, 106.78],
    [-6.385, 106.764],
    [-6.347, 106.775],
  ],
  [
    [-6.17, 106.971],
    [-6.2, 106.965],
    [-6.225, 106.955],
    [-6.25, 106.944],
    [-6.28, 106.917],
    [-6.315, 106.912],
    [-6.345, 106.921],
    [-6.368, 106.908],
    [-6.372, 106.94],
    [-6.35, 106.98],
    [-6.31, 107.01],
    [-6.26, 107.024],
    [-6.21, 107.02],
    [-6.178, 107.0],
  ],
].map((area) => area.map(([lat, lon]) => at(lat, lon)))
for (const area of AROUND) sheet(area, suburb, -0.1)
const ribbon = (pts: number[][], r: number, mat: THREE.Material, y = 0.02) => {
  const m = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(
        pts.map(([lat, lon]) => {
          const [x, z] = at(lat, lon)
          return new THREE.Vector3(x, 0, z)
        }),
        false,
        "centripetal",
      ),
      90,
      r,
      6,
    ).scale(1, 0.04, 1),
    mat,
  )
  m.position.y = y
  map.add(m)
}
ribbon(
  [
    [-6.135, 106.813],
    [-6.155, 106.818],
    [-6.176, 106.823],
    [-6.195, 106.823],
    [-6.21, 106.8205],
    [-6.225, 106.808],
    [-6.244, 106.799],
    [-6.27, 106.797],
    [-6.29, 106.775],
  ],
  1.1,
  wayMat,
)
ribbon(
  [
    [-6.13, 106.79],
    [-6.165, 106.788],
    [-6.19, 106.797],
    [-6.215, 106.812],
    [-6.235, 106.835],
    [-6.243, 106.868],
    [-6.215, 106.875],
    [-6.17, 106.876],
    [-6.13, 106.885],
    [-6.12, 106.85],
    [-6.13, 106.815],
    [-6.13, 106.79],
  ],
  1.1,
  wayMat,
)
ribbon(
  [
    [-6.115, 106.735],
    [-6.155, 106.728],
    [-6.19, 106.733],
    [-6.23, 106.757],
    [-6.27, 106.772],
    [-6.294, 106.79],
    [-6.297, 106.83],
    [-6.303, 106.87],
    [-6.29, 106.9],
    [-6.25, 106.93],
    [-6.2, 106.94],
    [-6.15, 106.945],
    [-6.115, 106.94],
  ],
  1.1,
  wayMat,
)
ribbon(
  [
    [-6.155, 106.69],
    [-6.17, 106.74],
    [-6.175, 106.79],
    [-6.176, 106.823],
    [-6.19, 106.87],
    [-6.2, 106.94],
  ],
  0.8,
  wayMat,
)
ribbon(
  [
    [-6.243, 106.868],
    [-6.3, 106.877],
    [-6.362, 106.895],
  ],
  1,
  wayMat,
)
ribbon(
  [
    [-6.356, 106.838],
    [-6.32, 106.846],
    [-6.285, 106.85],
    [-6.255, 106.86],
    [-6.225, 106.862],
    [-6.205, 106.85],
    [-6.18, 106.838],
    [-6.15, 106.83],
    [-6.12, 106.832],
  ],
  0.6,
  riverMat,
  0.05,
)
for (const way of [
  [
    [-6.243, 106.868],
    [-6.252, 106.92],
    [-6.248, 106.97],
    [-6.258, 107.02],
  ],
  [
    [-6.303, 106.838],
    [-6.35, 106.836],
    [-6.395, 106.826],
    [-6.434, 106.832],
  ],
  [
    [-6.294, 106.79],
    [-6.288, 106.745],
    [-6.284, 106.71],
    [-6.292, 106.664],
  ],
])
  ribbon(way, 1, wayMat)
export const inside = (x: number, z: number, area = EDGE) => {
  let c = false
  for (let i = 0, j = area.length - 1; i < area.length; j = i++) {
    const [xi, zi] = area[i],
      [xj, zj] = area[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c
  }
  return c
}
export const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), M.light, 420 + 190)
blocks.castShadow = true
{
  const m = new THREE.Matrix4()
  let n = 0
  while (n < 420) {
    const x = -105 + rnd() * 215,
      z = -80 + rnd() * 208
    if (!inside(x, z) || (x > -46 && x < 14 && z > -64 && z < 44)) continue
    const near = Math.max(0, 1 - Math.hypot(x, z) / 90)
    m.makeScale(1.6 + rnd() * 2.2, 0.8 + rnd() * 1.6 + near * rnd() * 8, 1.6 + rnd() * 2.2).setPosition(x, 0, z)
    blocks.setMatrixAt(n++, m)
  }
  let k = 11
  const roll = () => (k = (k * 16807) % 2147483647) / 2147483647
  while (n < 610) {
    const x = -130 + roll() * 290,
      z = -30 + roll() * 220
    if (!AROUND.some((area) => inside(x, z, area))) continue
    m.makeScale(1.6 + roll() * 2, 0.8 + roll() * 1.8, 1.6 + roll() * 2).setPosition(x, 0, z)
    blocks.setMatrixAt(n++, m)
  }
}
map.add(blocks)
blocks.frustumCulled = false
