import * as THREE from "three"
import { bake, box, cyl, group, ball } from "./kit"
import { M } from "./stage"

export const rod = (r: number, len: number, mat: THREE.Material, x: number, y: number, z: number, rz = 0) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat)
  m.position.set(x, y, z)
  m.rotation.z = rz
  m.castShadow = true
  return m
}
const PPE = { top: M.vest, legs: M.ink, hand: M.white, ppe: true }
export const worker = (pose: "carry" | "tablet" | "rider", o = PPE) => {
  const leg = (z: number) => {
    const knee = bake(
      group(
        rod(0.09, 0.24, o.legs, 0, -0.19, 0),
        box(0.34, 0.14, 0.18, M.ink, 0.06, -0.37, 0),
        box(0.35, 0.035, 0.19, M.helmet, 0.06, -0.45, 0),
      ),
    )
    knee.position.y = -0.41
    const hip = group(rod(0.105, 0.26, o.legs, 0, -0.19, 0), knee)
    hip.position.set(0, 0.875, z)
    hip.userData.knee = knee
    return hip
  }
  const arm = (z: number) => {
    const elbow = bake(group(rod(0.06, 0.18, M.skin, 0, -0.13, 0), ball(0.082, 0.09, 0.075, o.hand, 0, -0.3, 0)))
    elbow.position.y = -0.31
    const top = group(rod(0.078, 0.2, o.top, 0, -0.14, 0), elbow)
    top.position.set(0, 0.55, z)
    top.userData.elbow = elbow
    if (pose === "tablet") {
      top.rotation.z = 0.5
      elbow.rotation.z = 1.25
    }
    return top
  }
  const HIP = 0.86,
    arms = [arm(0.29), arm(-0.29)]
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    o.ppe ? M.helmet : M.ink,
  )
  dome.position.y = 0.05
  dome.castShadow = true
  const face = group(
    ball(0.155, 0.18, 0.155, M.skin),
    dome,
    ...(o.ppe ? [box(0.2, 0.03, 0.3, M.helmet, 0.16, 0.06, 0), box(0.4, 0.035, 0.05, M.helmet, -0.02, 0.24, 0)] : []),
  )
  if (!o.ppe) {
    dome.scale.set(0.86, 0.9, 0.86)
    dome.rotation.z = 0.35
    dome.position.set(-0.02, 0.0, 0)
  }
  face.children[0].position.y = -0.03
  const head = bake(face)
  head.position.set(0.02, 1.68 - HIP, 0)
  const legs = [leg(0.12), leg(-0.12)]
  const torso = group(
    rod(0.215, 0.32, o.top, 0, 1.17 - HIP, 0),
    ...(o.ppe
      ? [
          cyl(0.222, 0.055, M.white, 0, 1.08 - HIP, 0, "y"),
          cyl(0.222, 0.055, M.white, 0, 1.26 - HIP, 0, "y"),
          ...[-1, 1].map((k) => box(0.05, 0.3, 0.05, M.white, 0.2, 1.24 - HIP, k * 0.1)),
        ]
      : []),
  )
  const body = group(bake(torso), ...arms, head)
  body.position.y = HIP
  const g = group(...legs, body)
  g.userData = { legs, arms, body, head }
  return g
}
