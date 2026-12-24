export type Stops = [number, number][]

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const seg = (p: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const between = (p: number, stops: Stops, ease: typeof seg) => {
  const i = stops.findIndex((s) => s[0] >= p)
  if (i < 0) return stops[stops.length - 1][1]
  if (i === 0) return stops[0][1]
  const [a, va] = stops[i - 1],
    [b, vb] = stops[i]
  return lerp(va, vb, ease(p, a, b))
}

export const track = (p: number, stops: Stops) => between(p, stops, (q, a, b) => (q - a) / (b - a))

export const hold = (p: number, stops: Stops) => between(p, stops, seg)

export const glide = (p: number, stops: Stops) => {
  const n = stops.length - 1
  if (p <= stops[0][0]) return stops[0][1]
  if (p >= stops[n][0]) return stops[n][1]
  const slope = (i: number) => (stops[i + 1][1] - stops[i][1]) / (stops[i + 1][0] - stops[i][0])
  const speed = (i: number) => {
    if (i === 0 || i === n) return 0
    const a = slope(i - 1),
      b = slope(i)
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const i = stops.findIndex((s) => s[0] >= p) - 1,
    w = stops[i + 1][0] - stops[i][0],
    t = (p - stops[i][0]) / w
  return (
    stops[i][1] * (1 + 2 * t) * (1 - t) ** 2 +
    speed(i) * w * t * (1 - t) ** 2 +
    stops[i + 1][1] * t * t * (3 - 2 * t) +
    speed(i + 1) * w * t * t * (t - 1)
  )
}

const TURN: [number, number, number][] = [[0, 0, 0]]
{
  const n = 400
  for (let i = 1; i <= n; i++) {
    const a = (Math.PI / 2) * seg((i - 0.5) / n, 0, 1),
      [x, z] = TURN[i - 1]
    TURN.push([x + Math.sin(a) / n, z + Math.cos(a) / n, (Math.PI / 2) * seg(i / n, 0, 1)])
  }
}
const SIZE = TURN[400][0]
for (const q of TURN) {
  q[0] /= SIZE
  q[1] /= SIZE
}
export const TURN_LENGTH = 1 / SIZE
export const quarter = (t: number) => {
  const q = Math.min(1, Math.max(0, t)) * 400,
    i = Math.min(399, Math.floor(q))
  return [0, 1, 2].map((k) => lerp(TURN[i][k], TURN[i + 1][k], q - i))
}

const RIDE_AT = 0.7936,
  ABOUT_AT = 0.918
const PAGE: Stops = [
  [0, 0],
  [0.57322, RIDE_AT],
  [0.74758, RIDE_AT],
  [0.83743, ABOUT_AT],
  [0.94085, ABOUT_AT],
  [1, 1],
]
export const clock = (u: number) => ({
  P: track(u, PAGE),
  ride: Math.min(1, Math.max(0, (u - PAGE[1][0]) / (PAGE[2][0] - PAGE[1][0]))),
})
