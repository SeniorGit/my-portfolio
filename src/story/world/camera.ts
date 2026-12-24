import { glide, hold, lerp, seg } from "../timeline"
import { ridden, squash } from "./avenue"
import { TX } from "./highway"
import type { Moment } from "./moment"
import { PALLET_Z, XL, Z0 } from "./plan"
import { screen } from "./screen"
import { cam, shade, sun } from "./stage"
import { MOUTH, PICK } from "./street"

export function viewHeight({ p, l, look, loading, inCity, open, zoom, tall }: Moment) {
  const mapView = Math.max(250, (292 * screen.h) / screen.w / 1.12)
  const loadView =
    glide(l, [
      [0, 13],
      [0.1, 12.4],
      [0.2, 10],
      [0.44, 10.2],
      [0.56, 11],
      [0.72, 12.5],
      [0.88, 14],
      [1, 20],
    ]) *
    (1 - (tall ? 0.02 : 0.18) * look) *
    (tall ? 1.25 : 1)
  const near = lerp(
    hold(p, [
      [0.3, 26],
      [0.36, 25],
      [0.415, 11.5],
      [0.55, 12.5],
      [0.63, tall ? 31 : 25],
      [0.72, tall ? 32 : 28],
    ]),
    tall ? 46 : 42,
    open,
  )
  return (
    (loading
      ? loadView
      : inCity
        ? near * Math.pow(mapView / near, zoom)
        : glide(p, [
            [0, 20],
            [0.1, 22],
            [0.2, 26],
            [0.25, 32],
            [0.3, 32],
          ])) * (tall ? 1.12 + 0.1 * zoom : 1)
  )
}

export function aim(
  { p, l, look, out, inCity, ride, open, zoom, tall }: Moment,
  view: number,
  truck: { x: number; z: number },
) {
  const { x, z } = truck
  const hh = view / 2,
    hw = (hh * screen.w) / screen.h,
    fx = tall ? 0 : 0.3,
    fy = tall ? 0.28 : 0.1
  cam.left = -hw * (1 + fx)
  cam.right = hw * (1 - fx)
  cam.top = hh * (1 - fy)
  cam.bottom = -hh * (1 + fy)
  cam.updateProjectionMatrix()
  let tx, ty, tz
  if (inCity) {
    tx =
      900 +
      lerp(
        hold(p, [
          [0.3, -1.5],
          [0.36, -1.5],
          [0.415, tall ? 2.6 : 2.2],
          [0.55, 1],
          [0.63, -2.5],
        ]) -
          (tall ? 5 : 6) * open,
        tall ? 19 : 12,
        zoom,
      )
    ty = lerp(
      hold(p, [
        [0.36, 3.6],
        [0.415, 1.9],
        [0.63, 1.5],
      ]) +
        (tall ? 2 : -2) * open,
      0,
      zoom,
    )
    tz = lerp(
      (hold(p, [
        [0.3, MOUTH + 4],
        [0.36, MOUTH + 6],
        [0.415, PICK + 0.6],
        [0.555, PICK + 0.6],
        [0.63, tall ? -3.5 : -13],
        [0.72, tall ? -3 : -9],
      ]) +
        ridden(ride)) *
        squash(seg(zoom, 0, 0.75)),
      46,
      zoom,
    )
  } else {
    tx = lerp(
      (tall ? 1.7 : 0) * look +
        glide(l, [
          [0, XL + (tall ? 4.4 : 4.6)],
          [0.1, XL + (tall ? 4 : 4.4)],
          [0.2, XL + 2.9],
          [0.44, XL + 2.7],
          [0.6, XL + 0.3],
          [1, XL + 0.6],
        ]),
      Math.min(x + 0.6, TX - 1),
      out,
    )
    ty = lerp(
      (tall ? 0.4 : 1) * look +
        glide(l, [
          [0, 1.1],
          [0.5, 1.1],
          [0.75, 1.9],
          [1, 2.2],
        ]),
      2.2 + 2.6 * seg(p, 0.18, 0.25),
      out,
    )
    tz = lerp(
      -2.6 * look +
        glide(l, [
          [0, PALLET_Z - 0.2],
          [0.46, PALLET_Z],
          [0.56, PALLET_Z - 0.6],
          [0.72, 17],
          [0.9, 15.6],
          [1, Z0],
        ]),
      z,
      out,
    )
  }
  const az = inCity ? (Math.PI / 4) * (1 - zoom) : Math.PI / 4 - seg(p, 0.135, 0.225) * 1.5,
    el = lerp(0.5657, 0.92, inCity ? zoom : 0)
  cam.position.set(
    tx + 480 * Math.cos(el) * Math.sin(az),
    ty + 480 * Math.sin(el),
    tz + 480 * Math.cos(el) * Math.cos(az),
  )
  cam.lookAt(tx, ty, tz)
  cam.updateMatrixWorld()
  const reach2 = inCity && zoom > 0 ? Math.min(170, Math.max(34, view * 0.75)) : Math.min(34, view * 1.35),
    far = Math.max(1, reach2 / 34),
    sc = sun.shadow.camera
  sc.left = sc.bottom = -reach2
  sc.right = sc.top = reach2
  sc.far = 120 * far
  sc.updateProjectionMatrix()
  sun.target.position.set(tx, 0, tz)
  sun.position.set(tx + 16 * far, ty + 52 * far, tz + 34 * far)
  shade.position.set(tx, 0.04, tz)
  shade.scale.setScalar(far * 1.5)

  return tz
}
