import * as THREE from "three"
import { seg } from "../timeline"
import { hillMat } from "./highway"
import { M, sky } from "./stage"

const INKS = [
  [0.0, { bg: "#c6bff2", road: "#b7afe9", light: "#e6e2ff", dark: "#6f64c4", fg: "#17104a" }],
  [0.09, { bg: "#c6bff2", road: "#b7afe9", light: "#e6e2ff", dark: "#6f64c4", fg: "#17104a" }],
  [0.15, { bg: "#5dbd98", road: "#4dac88", light: "#a5e0c8", dark: "#22745a", fg: "#04251a" }],
  [0.299, { bg: "#5dbd98", road: "#4dac88", light: "#a5e0c8", dark: "#22745a", fg: "#04251a" }],
  [0.3, { bg: "#f6cf79", road: "#e5b85a", light: "#fff1cd", dark: "#b07a2c", fg: "#2b1700" }],
  [1, { bg: "#f6cf79", road: "#e5b85a", light: "#fff1cd", dark: "#b07a2c", fg: "#2b1700" }],
] as const
const PLACES = INKS.map(([p, c]) => ({
  p,
  bg: new THREE.Color(c.bg),
  road: new THREE.Color(c.road),
  light: new THREE.Color(c.light),
  dark: new THREE.Color(c.dark),
  fg: new THREE.Color(c.fg),
}))

let shown = ""
export function ink(p: number, root: HTMLElement) {
  let i = PLACES.findIndex((q) => q.p >= p)
  if (i < 1) i = i < 0 ? PLACES.length - 1 : 1
  const A = PLACES[i - 1],
    B = PLACES[i],
    t = seg(p, A.p, B.p)
  sky.lerpColors(A.bg, B.bg, t)
  M.road.color.lerpColors(A.road, B.road, t)
  M.light.color.lerpColors(A.light, B.light, t)
  M.dark.color.lerpColors(A.dark, B.dark, t)
  M.mark.color.copy(M.light.color)
  hillMat.color.copy(M.road.color)
  const bg = "#" + sky.getHexString(),
    fg = "#" + (t < 0.5 ? A : B).fg.getHexString()
  if (bg + fg === shown) return
  shown = bg + fg
  root.style.setProperty("--bg", bg)
  root.style.setProperty("--fg", fg)
}
export const forgetInk = () => (shown = "")
