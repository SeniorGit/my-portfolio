import { clock, glide, seg } from "../timeline"
import { screen } from "./screen"

const SPLIT = 0.312

export function momentAt(u: number) {
  const { P, ride } = clock(u),
    raw = Math.min(1, P / SPLIT),
    p = Math.max(0, (P - SPLIT) / (1 - SPLIT))
  return {
    P,
    p,
    raw,
    l: glide(raw, [
      [0, 0],
      [0.61, 0.78],
      [0.86, 0.82],
      [1, 1],
    ]),
    look: seg(raw, 0.62, 0.68) * (1 - seg(raw, 0.83, 0.87)),
    out: seg(P, SPLIT - 0.015, SPLIT + 0.015),
    inYard: P < SPLIT + 0.06,
    loading: P < SPLIT,
    inCity: p > 0.3,
    ride,
    open: seg(ride, 0, 0.14),
    zoom: seg(p, 0.725, 0.835),
    tall: screen.h > screen.w,
  }
}
export type Moment = ReturnType<typeof momentAt>
