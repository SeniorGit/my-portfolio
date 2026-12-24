import * as THREE from "three"
import { seg } from "../timeline"
import { fleet } from "./fleet"
import { landmarks } from "./landmarks"
import type { Moment } from "./moment"
import { phone, STEPS } from "./passenger"
import { screen } from "./screen"
import { cam } from "./stage"
import { PICK } from "./street"
import { tags } from "./yard"

const spot = new THREE.Vector3(),
  kerb = new THREE.Vector3()
const toScreen = (v: THREE.Vector3) => {
  spot.copy(v).project(cam)
  return [((spot.x + 1) / 2) * screen.w, ((1 - spot.y) / 2) * screen.h + screen.bar]
}
const show = (el: HTMLElement, o: number, at: THREE.Vector3) => {
  const seen = o > 0.02
  el.style.visibility = seen ? "visible" : "hidden"
  el.style.opacity = String(o)
  if (!seen) return
  const [a, b] = toScreen(at)
  el.style.transform = `translate(${a}px,${b}px)`
}
let measured = 0,
  box: [number, number] = [0, 0]
const phoneSize = () => {
  if (measured !== screen.w) box = [phone.offsetWidth, phone.offsetHeight]
  measured = screen.w
  return box
}

export function placeLabels({ p, look, open, zoom, tall }: Moment, z: number) {
  for (const { el, at } of tags) show(el, seg(look, 0.5, 1), at)
  const named = seg(p, 0.835, 0.86)
  for (const { el, end, street, quiet } of landmarks) {
    const pass = street ? (1 - seg(Math.abs(street[1] - z), 20, 27)) * open * (1 - seg(zoom, 0, 0.12)) : 0
    show(el, Math.max(pass, quiet && screen.w <= 640 ? 0 : named), end)
  }
  for (const { el, end } of fleet) show(el, named, end)

  const booking = seg(p, 0.405, 0.42) * (1 - seg(p, 0.492, 0.505))
  phone.style.visibility = booking > 0.02 ? "visible" : "hidden"
  phone.style.opacity = String(booking)
  if (booking <= 0.02) return
  const step = p < 0.437 ? 0 : p < 0.474 ? 1 : 2
  if (phone.dataset.step !== String(step)) {
    phone.dataset.step = String(step)
    phone.querySelector("p")!.textContent = STEPS[step]
  }
  const [a, b] = toScreen(kerb.set(900 + 2.9, tall ? 0 : 2, PICK + 0.3)),
    [w, h] = phoneSize(),
    left = Math.min(screen.w - w - 10, tall ? Math.max(12, a - w / 2) : a + 34),
    top = Math.min(screen.h + screen.bar - h - 12, b + (tall ? 18 : -14))
  phone.style.transform = `translate(${left}px,${top}px)`
}
