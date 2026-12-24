import * as THREE from "three"
import { unitPlane, place } from "./geometry"
import type { Frame, Plane } from "./types"
import vert from "./shaders/plain.vert?raw"
import frag from "./shaders/hero.frag?raw"

export class FieldPlane implements Plane {
  private scene: THREE.Scene
  private el: HTMLElement
  private mesh: THREE.Mesh
  private material: THREE.ShaderMaterial
  private mouse = new THREE.Vector2(-9999, -9999)

  constructor(scene: THREE.Scene, el: HTMLElement) {
    this.scene = scene
    this.el = el
    this.material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: this.mouse },
        uTime: { value: 0 },
        uBase: { value: 0.22 },
        uColor: { value: new THREE.Vector3(47 / 255, 75 / 255, 1) },
      },
    })
    this.mesh = new THREE.Mesh(unitPlane, this.material)
    this.mesh.visible = false
    scene.add(this.mesh)
  }

  update(f: Frame) {
    const r = this.el.getBoundingClientRect()
    if (!place(this.mesh, r, f)) return
    const u = this.material.uniforms
    u.uRes.value.set(r.width, r.height)
    this.mouse.x += (f.pointer.x - r.left - this.mouse.x) * 0.12
    this.mouse.y += (r.height - (f.pointer.y - r.top) - this.mouse.y) * 0.12
    u.uTime.value = f.t
    u.uBase.value = document.documentElement.classList.contains("dark") ? 0.55 : 0.22
  }

  dispose() {
    this.scene.remove(this.mesh)
    this.material.dispose()
  }
}
