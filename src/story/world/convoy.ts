import { glide, quarter, seg, TURN_LENGTH } from "../timeline"
import { roll } from "./cars"
import { cars, TX } from "./highway"
import type { Moment } from "./moment"
import { TURN, XL, Z0 } from "./plan"
import { convoy, truck } from "./truck"

const ARC = TURN * TURN_LENGTH,
  LEAD = Z0 - TURN,
  ON_ROAD = LEAD + ARC - (XL + TURN)
function drive({ g, wheels }: typeof truck, bay: number, s: number) {
  const [x, z, a] = quarter((s - LEAD) / ARC)
  g.position.set(bay + x * TURN + Math.max(0, s - LEAD - ARC), 0, Z0 - Math.min(s, LEAD) - z * TURN)
  g.rotation.y = Math.PI / 2 - a
  wheels.forEach((w) => (w.rotation.z = -s / 0.55))
}

export function driveOut({ P, p, inCity }: Moment) {
  const s = glide(p, [
    [0, 0],
    [0.02, 1.8],
    [0.09, ON_ROAD + 6],
    [0.25, ON_ROAD + TX - 7],
    [0.29, ON_ROAD + TX + 15],
  ])
  drive(truck, XL, s)
  drive(convoy[0], XL - 5.4, s + 18.4 * seg(P, 0.262, 0.35))
  drive(convoy[1], XL - 10.8, Math.max(0, s - 1.6 * seg(s, 0, 8)))
  for (const t of [truck, ...convoy]) t.g.visible = !inCity && t.g.position.x < TX + 12
  for (const c of cars) {
    roll(c, c.userData.x + 8 - p * 170, -1)
    c.visible = !inCity && c.position.x < TX + 10
  }
}
