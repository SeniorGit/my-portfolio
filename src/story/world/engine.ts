import * as THREE from "three"
import { seg } from "../timeline"
import { aim, viewHeight } from "./camera"
import { driveOut } from "./convoy"
import { street } from "./fleet"
import { forgetInk, ink } from "./inks"
import { placeLabels } from "./labels"
import { momentAt } from "./moment"
import { governor, uploader } from "./quality"
import { screen } from "./screen"
import { cam, layer, scene, sun } from "./stage"
import { city } from "./street"
import { truck } from "./truck"
import { yard } from "./yard"
import { rollClouds } from "./clouds"

const FADE = 0.01

function pose(u: number, root: HTMLElement) {
  const m = momentAt(u)
  yard(m)
  ink(m.p, root)
  city.visible = m.inCity
  driveOut(m)
  const view = viewHeight(m)
  if (m.inCity) street(m.p, m.zoom, m.ride, view)
  const z = aim(m, view, truck.g.position)
  rollClouds(m.p)
  placeLabels(m, z)
  for (const o of scene.children) o.matrixWorldAutoUpdate = o.visible
}

function captions(root: HTMLElement) {
  const caps = [...root.querySelectorAll<HTMLElement>("[data-from]")].map((el) => ({
    el,
    from: Number(el.dataset.from),
    to: Number(el.dataset.to),
  }))
  const bar = root.querySelector<HTMLElement>(".story-bar"),
    stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => ({
      el,
      from: caps.find((c) => c.el.id === el.dataset.stop)?.from ?? 0,
    }))
  let last: unknown
  return {
    barHeight: () => bar?.offsetHeight ?? 0,
    update(p: number) {
      for (const { el, from, to } of caps) {
        const o = (from <= 0 ? 1 : seg(p, from, from + FADE)) * (to >= 1 ? 1 : 1 - seg(p, to - FADE, to))
        el.style.opacity = String(o)
        el.style.pointerEvents = o > 0.5 ? "auto" : "none"
      }
      bar?.style.setProperty("--p", p.toFixed(4))
      const current = stops.filter((q) => p >= q.from - 0.002).pop()
      if (current === last) return
      for (const q of stops)
        if (q === current) q.el.setAttribute("aria-current", "true")
        else q.el.removeAttribute("aria-current")
      last = current
    },
  }
}

export function mountStory(root: HTMLElement, onReady: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true }),
    canvas = renderer.domElement,
    touch = matchMedia("(pointer: coarse)").matches
  renderer.shadowMap.enabled = true
  if (touch) sun.shadow.mapSize.set(1024, 1024)
  canvas.setAttribute("aria-hidden", "true")
  root.prepend(canvas)
  root.append(layer)
  forgetInk()
  const quality = governor(renderer, Math.min(devicePixelRatio, touch ? 1.75 : 2)),
    text = captions(root)

  let max = 1,
    dirty = true
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    if (w === screen.w && h === screen.h && !dirty) return
    Object.assign(screen, { w, h, bar: text.barHeight() })
    renderer.setSize(w, h, false)
    dirty = true
  }
  addEventListener("resize", resize)
  resize()

  const goal = () => Math.min(1, Math.max(0, scrollY / max)),
    upload = uploader(renderer, scene, cam)
  let p = goal(),
    before = performance.now(),
    id = 0,
    live = true
  const loop = (now: number) => {
    id = requestAnimationFrame(loop)
    const gap = now - before,
      left = goal() - p
    before = now
    const uploading = upload()
    if (Math.abs(left) < 0.00002 && !dirty && !uploading) return quality.rest()
    if (!uploading) quality.watch(gap)
    p = Math.abs(left) < 0.00004 ? p + left : p + left * (1 - Math.exp(-5 * Math.min(0.05, gap / 1000)))
    dirty = false
    text.update(p)
    quality.shadows()
    pose(p, root)
    renderer.render(scene, cam)
  }
  renderer
    .compileAsync(scene, cam)
    .catch((err) => console.error("Story shaders will compile on first use", err))
    .then(() => {
      if (!live) return
      id = requestAnimationFrame(loop)
      onReady()
    })
  return () => {
    live = false
    cancelAnimationFrame(id)
    removeEventListener("resize", resize)
    layer.remove()
    canvas.remove()
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
