import * as THREE from "three"
import { group } from "./kit"
import { cam, rnd } from "./stage"
import { seg } from "../timeline"

const big = Array.from({ length: 200 }, (_, i) => ({
  x: ((i % 20) - 9.5) * 0.135 + (rnd() - 0.5) * 0.05,
  y: (Math.floor(i / 20) - 4.5) * 0.125 + (rnd() - 0.5) * 0.05,
  r: 0.125 + rnd() * 0.06,
  z: rnd() * 0.3,
  d: rnd(),
}))
const puffs = [
  ...big,
  ...big.flatMap((q, i) =>
    [0, 1].map((k) => {
      const a = 0.5 + k * 1.5 + ((i * 7) % 10) * 0.08
      return {
        x: q.x + Math.cos(a) * q.r * 0.85,
        y: q.y + Math.sin(a) * q.r * 0.8,
        r: q.r * (0.42 + 0.12 * k),
        z: q.z + 0.03,
        d: q.d,
      }
    }),
  ),
]
const COOL = new THREE.Color("#8fa3b8"),
  WARM = new THREE.Color("#c9a877")
const mist = new THREE.InstancedMesh(
  new THREE.SphereGeometry(1, 24, 16),
  new THREE.MeshLambertMaterial({ color: "#ffffff", emissive: COOL, emissiveIntensity: 0.25 }),
  puffs.length,
)
mist.frustumCulled = false
const veil = group(mist)
cam.add(veil)
const puff = new THREE.Matrix4(),
  size = new THREE.Vector3()

export function rollClouds(p: number) {
  veil.visible = p > 0.255 && p < 0.35
  if (!veil.visible) return
  veil.position.set((cam.left + cam.right) / 2, (cam.top + cam.bottom) / 2, -60)
  veil.scale.setScalar(cam.top - cam.bottom)
  mist.material.emissive.lerpColors(COOL, WARM, seg(p, 0.292, 0.325))
  puffs.forEach((q, i) => {
    const order = (0.6 - q.y) * 0.45 + q.d * 0.3,
      k = seg(p, 0.256 + order * 0.012, 0.286 + order * 0.012),
      gone = seg(p, 0.304 + order * 0.012, 0.336 + order * 0.012)
    const r = Math.max(0.0001, q.r * (0.6 + 0.4 * k) * (1 - 0.35 * gone)),
      drift = (p - 0.3) * (1.2 + q.d * 1.6) * (q.d > 0.5 ? 1 : -1)
    puff
      .makeRotationZ(q.d * 6.28)
      .scale(size.set(r * (1 + 0.2 * q.d), r, r))
      .setPosition(q.x * (1 + 0.45 * gone) + drift, q.y - (1 - k) * 1.35 + gone * (1.15 + 0.4 * q.d), q.z)
    mist.setMatrixAt(i, puff)
  })
  mist.instanceMatrix.needsUpdate = true
}
