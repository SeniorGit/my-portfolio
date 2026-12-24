import * as THREE from "three"
import { live } from "./kit"

export const scene = new THREE.Scene()
export const sky = new THREE.Color()
scene.background = sky
export const lit = (c = "#ffffff") => new THREE.MeshLambertMaterial({ color: c })
export const M = {
  light: live(lit()),
  dark: live(lit()),
  road: new THREE.MeshBasicMaterial(),
  mark: new THREE.MeshBasicMaterial(),
  white: lit("#ffffff"),
  ink: lit("#1b2430"),
  red: lit("#d92e1c"),
  redDark: lit("#a81f11"),
  vest: lit("#ff7a1a"),
  helmet: lit("#ffcf24"),
  wood: lit("#c08a52"),
  carton: lit("#d9a56c"),
  skin: lit("#a86f4c"),
  tape: lit("#ff9d8c"),
  drum: lit("#2f6fd0"),
  leaf: lit("#2fa36b"),
  sack: lit("#f3ead6"),
}
scene.add(new THREE.HemisphereLight("#ffffff", "#c9c9d6", 2.1))
export const sun = new THREE.DirectionalLight("#ffffff", 2)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.bias = -0.0006
sun.shadow.normalBias = 0.04
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120 })
scene.add(sun, sun.target)
export const shade = new THREE.Mesh(
  new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2),
  new THREE.ShadowMaterial({ opacity: 0.2 }),
)
shade.receiveShadow = true
scene.add(shade)

export const flat = (w: number, d: number, mat: THREE.Material, x: number, z: number, y = 0.01) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat)
  m.position.set(x, y, z)
  scene.add(m)
}
export let s = 7
export const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647

export const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000)
scene.add(cam)

export const layer = document.createElement("div")
layer.setAttribute("aria-hidden", "true")
export const tagFor = (html: string, cls = "") => {
  const el = document.createElement("div")
  el.className = "story-tag " + cls
  el.innerHTML = `<span>${html}</span>`
  layer.append(el)
  return el
}
