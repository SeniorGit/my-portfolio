import * as THREE from "three"
import { lerp, seg } from "../timeline"
import { box } from "./kit"
import { worker } from "./people"
import { layer, M } from "./stage"
import { city, PICK } from "./street"
import { glassMat } from "./van"

export const rider = worker("rider", { top: M.drum, legs: glassMat, hand: M.skin, ppe: false })
const handset = box(0.03, 0.2, 0.11, M.ink, 0.37, 0.52, 0.2),
  lit2 = box(0.012, 0.17, 0.09, M.white, 0.353, 0.524, 0.2)
handset.rotation.z = lit2.rotation.z = -0.45
const bag = box(0.2, 0.42, 0.34, M.vest, -0.27, 0.38, 0)
rider.userData.body.add(handset, lit2, bag)
city.add(rider)
export const phone = document.createElement("div")
phone.className = "story-phone"
phone.innerHTML = `<strong>Kadou</strong><dl><dt>From</dt><dd>JGC</dd><dt>To</dt><dd>SCBD</dd></dl><p></p>`
layer.append(phone)
export const STEPS = ["Book a seat", "Shuttle on its way", "Your shuttle is here"]

export function walkIn(p: number) {
  const walk = seg(p, 0.494, 0.535),
    { legs, arms, body, head } = rider.userData,
    look = seg(p, 0.455, 0.475)
  const rx = lerp(2.75, -0.1, walk),
    stride = Math.sin(walk * Math.PI),
    ph = rx * 5
  rider.visible = p < 0.536
  rider.position.set(rx, 0.16 + 0.24 * seg(rx, 1.5, 0.95), PICK + 0.22)
  rider.rotation.y = lerp(Math.PI + 0.75, Math.PI, seg(p, 0.47, 0.492))
  legs.forEach((h: THREE.Group, i: number) => {
    const a = ph + i * Math.PI
    h.rotation.z = Math.sin(a) * 0.45 * stride
    h.userData.knee.rotation.z = -Math.max(0, Math.cos(a)) * 0.8 * stride - 0.05
  })
  body.rotation.z = -0.18 * seg(walk, 0.45, 0.7)
  head.rotation.z = -0.38 * (1 - look)
  head.rotation.y = 0.5 * look * (1 - seg(p, 0.476, 0.49))
  arms.forEach((a: THREE.Group, i: number) => {
    const holds = i === 0 ? 1 - seg(p, 0.485, 0.5) : 0
    a.rotation.z = lerp(Math.sin(ph + i * Math.PI) * 0.4 * stride, 0.35, holds)
    a.userData.elbow.rotation.z = lerp(0.2, 1.55, holds)
  })
  handset.visible = lit2.visible = p < 0.49
}
