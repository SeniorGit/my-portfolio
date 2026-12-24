import * as THREE from "three"
import type { Frame } from "./types"

export const unitPlane = new THREE.PlaneGeometry(1, 1, 24, 24)

export function place(mesh: THREE.Mesh, r: DOMRect, f: Frame): boolean {
  const on = r.width > 0 && r.bottom > -120 && r.top < f.vh + 120
  mesh.visible = on
  if (on) {
    mesh.scale.set(r.width, r.height, 1)
    mesh.position.set(r.left + r.width / 2 - f.vw / 2, f.vh / 2 - (r.top + r.height / 2), 0)
  }
  return on
}
