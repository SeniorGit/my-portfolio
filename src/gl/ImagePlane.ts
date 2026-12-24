import * as THREE from "three"
import { gsap, EASE_OUT, revealOnce } from "@/lib/motion"
import { unitPlane, place } from "./geometry"
import type { Frame, Plane } from "./types"
import vert from "./shaders/distort.vert?raw"
import frag from "./shaders/distort.frag?raw"

export class ImagePlane implements Plane {
  private scene: THREE.Scene
  private el: HTMLImageElement
  private mesh: THREE.Mesh
  private material: THREE.ShaderMaterial
  private texture: THREE.Texture | null = null
  private mouse = new THREE.Vector2(0.5, 0.5)
  private hover = 0
  private ready = false
  private stopReveal: (() => void) | null = null
  private onLoad = () => this.init()

  constructor(scene: THREE.Scene, el: HTMLImageElement) {
    this.scene = scene
    this.el = el
    this.material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      uniforms: {
        uTex: { value: null },
        uPlane: { value: new THREE.Vector2(1, 1) },
        uImage: { value: new THREE.Vector2(1, 1) },
        uMouse: { value: this.mouse },
        uHover: { value: 0 },
        uVelocity: { value: 0 },
        uTime: { value: 0 },
        uReveal: { value: 0 },
        uZoom: { value: 1.18 },
      },
    })
    this.mesh = new THREE.Mesh(unitPlane, this.material)
    this.mesh.visible = false
    scene.add(this.mesh)
    if (el.complete && el.naturalWidth) this.init()
    else el.addEventListener("load", this.onLoad, { once: true })
  }

  private init() {
    const u = this.material.uniforms
    this.texture = new THREE.Texture(this.el)
    this.texture.needsUpdate = true
    u.uTex.value = this.texture
    u.uImage.value.set(this.el.naturalWidth, this.el.naturalHeight)
    this.ready = true
    this.stopReveal = revealOnce(this.el, () => {
      gsap.to(u.uReveal, { value: 1, duration: 1.1, ease: "power4.inOut" })
      gsap.to(u.uZoom, { value: 1, duration: 1.4, ease: EASE_OUT })
    })
  }

  update(f: Frame) {
    if (!this.ready) return
    const r = this.el.getBoundingClientRect()
    if (!place(this.mesh, r, f)) return
    const inside = f.pointer.x >= r.left && f.pointer.x <= r.right && f.pointer.y >= r.top && f.pointer.y <= r.bottom
    this.hover += ((inside ? 1 : 0) - this.hover) * 0.08
    if (inside) this.mouse.set((f.pointer.x - r.left) / r.width, 1 - (f.pointer.y - r.top) / r.height)
    const u = this.material.uniforms
    u.uPlane.value.set(r.width, r.height)
    u.uHover.value = this.hover * f.strength
    u.uVelocity.value = f.velocity * f.strength
    u.uTime.value = f.t
  }

  dispose() {
    this.stopReveal?.()
    this.el.removeEventListener("load", this.onLoad)
    gsap.killTweensOf([this.material.uniforms.uReveal, this.material.uniforms.uZoom])
    this.scene.remove(this.mesh)
    this.texture?.dispose()
    this.material.dispose()
  }
}
