import * as THREE from "three"
import { glide, lerp, seg, track, type Stops } from "../timeline"
import { BELT, END, factory, GAP, work } from "./factory"
import { forks, lift, tyres } from "./forklift"
import { bake, box, cyl, group } from "./kit"
import type { Moment } from "./moment"
import { PALLET_Z, XL, Z0 } from "./plan"
import { scene, M, flat, tagFor } from "./stage"
import { truck, goods, GOODS, CENTRE, FRONT, MID, L } from "./truck"
import { pallet, parcel, slot } from "./goods"
import { worker } from "./people"

flat(70, 60, M.road, XL - 18, 32.6, 0.005)
for (const x of [2.7, -2.7]) flat(0.16, 13, M.mark, XL + x, 11, 0.02)
for (const x of [-8.1, -13.5]) flat(0.16, 13, M.mark, XL + x, 11, 0.02)
for (const [w, d, x, z] of [
  [2.6, 0.12, 0, -1.2],
  [2.6, 0.12, 0, 1.2],
  [0.12, 2.5, -1.25, 0],
  [0.12, 2.5, 1.25, 0],
])
  flat(w, d, M.mark, XL + x, PALLET_Z + z, 0.02)
const stack = pallet()
for (let i = 0; i < 10; i++) {
  const b = parcel()
  b.position.fromArray(slot(i))
  stack.add(b)
}
export const load = bake(stack)
scene.add(load)
const riding = [2, 3, 4, 5, 6, 7].map((k) => {
  const b = bake(parcel())
  b.userData.k = k
  scene.add(b)
  return b
})
const empties = bake(
  group(
    ...[0, 1, 2, 3, 4].map((i) => {
      const q = pallet()
      q.position.y = i * 0.17
      q.rotation.y = (i % 2) * 0.05
      return q
    }),
  ),
)
empties.position.set(XL + 3.4, 0, PALLET_Z + 2.7)
scene.add(empties)
const cone = (x: number, z: number) => {
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 20), M.vest)
  c.position.set(x, 0.36, z)
  c.castShadow = true
  scene.add(c, box(0.46, 0.06, 0.46, M.vest, x, 0.03, z), cyl(0.125, 0.1, M.white, x, 0.4, z, "y"))
}
cone(XL + 2.3, 16.6)
cone(XL - 2.3, 16.6)

const picker = worker("carry"),
  planner = worker("tablet")
export const tablet = box(0.03, 0.26, 0.38, M.ink, 0.5, 0.36, 0)
tablet.rotation.z = -0.7
const glow = box(0.012, 0.21, 0.32, M.white, 0.48, 0.372, 0)
glow.rotation.z = -0.7
planner.userData.body.add(tablet, glow)
planner.position.set(XL - 2.9, 0, 17.4)
planner.rotation.y = 0.9
scene.add(picker, planner)
const carried = [bake(parcel()), bake(parcel())]
scene.add(...carried)

export const beam = group(box(0.34, 0.03, L, M.light, 0, 0, 0), box(0.5, 0.04, 0.07, M.dark, 0, 0.01, 0))
beam.position.set(XL + 2, 0.03, Z0 - MID)
const bob = group(cyl(0.3, 0.09, M.red, 0, 0.05, 0, "y"), cyl(0.12, 0.1, M.white, 0, 0.06, 0, "y"))
beam.add(bob)
scene.add(beam)
export const tags = GOODS.map((g) => ({
  el: tagFor(`<b>${g.name}</b><i>${g.list}</i>`),
  at: new THREE.Vector3(XL + 0.57, 2.75, Z0 - g.x),
}))
tags.push({
  el: tagFor(`<b>Balanced</b>${FRONT}% front, ${100 - FRONT}% rear`, "even"),
  at: new THREE.Vector3(XL + 2, 0.1, Z0 - MID - CENTRE),
})

function act(l: number) {
  const far = END - 0.95,
    near = XL + 1.12
  const PATH: Stops = [
    [0, far],
    [0.085, far],
    [0.165, near],
    [0.215, near],
    [0.275, far],
    [0.335, far],
    [0.405, near],
    [0.46, near],
    [0.53, far],
    [1, far],
  ]
  const TAKE = [0.03, 0.29],
    GIVE = [0.17, 0.41]
  const px = track(l, PATH),
    toBelt = track(l, [
      [0, 1],
      [0.07, 1],
      [0.1, 0],
      [0.205, 0],
      [0.235, 1],
      [0.32, 1],
      [0.35, 0],
      [0.45, 0],
      [0.48, 1],
      [1, 1],
    ])
  const turn = Math.PI * (1 - seg(toBelt, 0, 1)),
    pace = Math.min(1, Math.abs(track(Math.min(1, l + 0.012), PATH) - track(Math.max(0, l - 0.012), PATH)) / 0.55)
  const bump = (at: number, w: number) => Math.max(0, 1 - Math.abs(l - at) / w)
  const reach = seg(
    Math.max(
      bump(TAKE[0] + 0.012, 0.03),
      bump(TAKE[1] + 0.012, 0.03),
      bump(GIVE[0] + 0.022, 0.034),
      bump(GIVE[1] + 0.022, 0.034),
    ),
    0,
    1,
  )
  const holding = Math.max(
    ...[0, 1].map((i) => seg(l, TAKE[i] - 0.02, TAKE[i] + 0.012) * (1 - seg(l, GIVE[i] + 0.03, GIVE[i] + 0.055))),
  )
  const { legs, arms, body, head } = picker.userData,
    phase = px * 4.9
  picker.position.set(px, 0, PALLET_Z)
  picker.rotation.y = turn
  legs.forEach((hip: THREE.Group, i: number) => {
    const a = phase + i * Math.PI
    hip.rotation.z = Math.sin(a) * 0.48 * pace + reach * 0.42
    hip.userData.knee.rotation.z = -(Math.max(0, Math.cos(a)) * 0.85 * pace + 0.06 + reach * 0.78)
    hip.position.y = 0.875 - reach * 0.055 - Math.abs(Math.sin(phase)) * 0.035 * pace
  })
  body.position.y = 0.86 - reach * 0.055 - Math.abs(Math.sin(phase)) * 0.035 * pace
  body.rotation.z = -reach * 0.36 + holding * 0.05
  head.rotation.z = reach * 0.1 - holding * 0.12
  arms.forEach((a: THREE.Group, i: number) => {
    a.rotation.z = lerp(Math.sin(phase + (1 - i) * Math.PI) * 0.45 * pace, 0.42, holding) + reach * 0.75
    a.userData.elbow.rotation.z = lerp(0.22 + 0.2 * pace, 1.12, holding) - reach * 0.62
  })
  const rolled = GAP * (seg(l, 0.09, 0.265) + seg(l, 0.35, 0.52)),
    onBelt = (k: number) => END + k * GAP - rolled
  riding.forEach((b) => b.position.set(onBelt(b.userData.k), BELT + 0.21, PALLET_Z))

  const fx = glide(l, [
      [0.56, 0],
      [0.6, 0.5],
      [0.65, 3.4],
      [0.69, 5.7],
      [0.715, 5.9],
      [0.75, 2.33],
      [0.765, 2.33],
      [0.8, 6.6],
    ]),
    fz = glide(l, [
      [0.24, 48],
      [0.45, 30],
      [0.53, PALLET_Z + 1.75],
      [0.56, PALLET_Z + 1.75],
      [0.6, 21.4],
      [0.65, 17.6],
      [0.69, 14.9],
      [0.715, 14.1],
    ]),
    turned = glide(l, [
      [0.56, Math.PI / 2],
      [0.6, 1.15],
      [0.65, 0.95],
      [0.69, 2],
      [0.715, Math.PI],
    ])
  const fy = 1.32 * seg(l, 0.54, 0.64) - 0.2 * seg(l, 0.75, 0.763) - 1.06 * seg(l, 0.8, 0.86)
  lift.position.set(XL + fx, 0, fz)
  lift.rotation.y = turned
  forks.position.y = fy + 0.02
  tyres.forEach((t) => (t.rotation.z = (fz + fx) / t.userData.r))
  const held = l > 0.535,
    dropped = l > 0.764
  if (dropped) load.position.set(XL + 0.58, 1.13, 14.1)
  else if (held) load.position.set(XL + fx + 1.75 * Math.cos(turned), Math.max(fy, 0), fz - 1.75 * Math.sin(turned))
  else load.position.set(XL, 0, PALLET_Z)
  load.rotation.y = held ? turned - Math.PI / 2 : 0
  const spin = load.rotation.y
  load.visible = goods.visible = l < 0.985

  carried.forEach((b, i) => {
    const s = slot(10 + i),
      down = seg(l, GIVE[i], GIVE[i] + 0.04),
      up = seg(l, TAKE[i], TAKE[i] + 0.028)
    const near01 = seg(l, GIVE[i] - 0.05, GIVE[i]),
      grip = 0.5
    const hand = [
      px + Math.cos(turn) * grip,
      1.14 + near01 * 0.2 - Math.abs(Math.sin(phase)) * 0.035 * pace,
      PALLET_Z - Math.sin(turn) * grip,
    ]
    const rest = [
        load.position.x + s[0] * Math.cos(spin) + s[2] * Math.sin(spin),
        load.position.y + s[1],
        load.position.z - s[0] * Math.sin(spin) + s[2] * Math.cos(spin),
      ],
      from = [onBelt(i), BELT + 0.21, PALLET_Z]
    b.position.fromArray([0, 1, 2].map((k) => lerp(lerp(from[k], hand[k], up), rest[k], down)))
    b.position.y += Math.sin(down * Math.PI) * 0.1 + Math.sin(up * Math.PI) * 0.06
    b.rotation.y = up > 0 && down < 1 ? turn : spin
    b.visible = load.visible
  })
  planner.userData.head.rotation.z = -0.22 + 0.22 * seg(l, 0.5, 0.56)
  work(l * 9)
  truck.open(1 - seg(l, 0.88, 0.975), 1 - seg(l, 0.835, 0.905))
}

export function yard({ p, l, raw, look, inYard, tall }: Moment) {
  if (inYard) act(l)
  const sunk = tall ? seg(raw, 0.43, 0.49) : 0
  for (const o of [empties, picker]) o.scale.setScalar(Math.max(1 - sunk, 0.001))
  factory.position.y = -5 * sunk
  for (const b of riding) b.position.y -= 5 * sunk
  beam.visible = look > 0.01
  beam.scale.z = Math.max(look, 0.01)
  bob.position.z = -CENTRE + (1 - seg(raw, 0.66, 0.76)) * Math.cos(raw * 90) * 1.6
  for (const o of [picker, planner, lift, empties]) o.visible = p < 0.2
  for (const o of [factory, ...riding]) o.visible = p < 0.2 && sunk < 1
  load.visible &&= p < 0.01
  for (const b of carried) b.visible &&= p < 0.01
}
