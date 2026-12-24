import { test } from "node:test"
import assert from "node:assert/strict"
import { clock, glide, quarter, TURN_LENGTH, type Stops } from "./timeline.ts"

test("clock: starts at 0, ends at 1, never runs backwards", () => {
  assert.equal(clock(0).P, 0)
  assert.equal(clock(1).P, 1)
  for (let u = 0; u < 1; u += 0.001) assert.ok(clock(u + 0.001).P >= clock(u).P)
})
test("clock: the scene waits while the ride runs from 0 to 1", () => {
  assert.equal(clock(0.57).ride, 0)
  assert.equal(clock(0.76).ride, 1)
  assert.equal(clock(0.6).P, clock(0.72).P)
})
test("glide: hits every stop, never overshoots, speed never jumps", () => {
  const stops: Stops = [
    [0, 0],
    [0.02, 1.6],
    [0.09, 26],
    [0.25, 113],
    [0.29, 135],
  ]
  for (const [p, v] of stops) assert.ok(Math.abs(glide(p, stops) - v) < 1e-9)
  const d = 1e-5
  let last = 0
  for (let p = 0; p < 0.29; p += d) {
    const speed = (glide(p + d, stops) - glide(p, stops)) / d
    assert.ok(speed >= -1e-6)
    assert.ok(Math.abs(speed - last) < 5, `speed jumps at ${p}`)
    last = speed
  }
})
test("quarter: goes from straight ahead to 90 degrees, one unit aside and one ahead, at even speed", () => {
  assert.deepEqual(quarter(0), [0, 0, 0])
  const [x, z, a] = quarter(1)
  assert.ok(Math.abs(x - 1) < 1e-9 && Math.abs(z - 1) < 1e-3 && Math.abs(a - Math.PI / 2) < 1e-9)
  for (let t = 0; t < 1; t += 0.05) {
    const p = quarter(t),
      q = quarter(t + 0.05)
    assert.ok(Math.abs(Math.hypot(q[0] - p[0], q[1] - p[1]) - 0.05 * TURN_LENGTH) < 0.002)
  }
})
