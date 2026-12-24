import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export const EASE_OUT = "expo.out"
export const DUR = { fast: 0.15, base: 0.3, slow: 0.9 }

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

type FrameHook = (seconds: number) => void
const frameHooks = new Set<FrameHook>()
export const onFrame = (fn: FrameHook) => {
  frameHooks.add(fn)
  return () => {
    frameHooks.delete(fn)
  }
}
export const runFrameHooks = (seconds: number) => frameHooks.forEach((fn) => fn(seconds))

const pending = new Map<Element, () => void>()
let queued = false

function flush() {
  queued = false
  const limit = window.innerHeight * 0.88
  for (const [el, play] of pending) {
    if (el.getBoundingClientRect().top < limit) {
      pending.delete(el)
      play()
    }
  }
}

function queue() {
  if (queued || !pending.size) return
  queued = true
  requestAnimationFrame(flush)
}

if (typeof window !== "undefined") {
  window.addEventListener("scroll", queue, { passive: true })
  window.addEventListener("resize", queue)
}

export function revealOnce(el: Element, play: () => void) {
  pending.set(el, play)
  queue()
  return () => {
    pending.delete(el)
  }
}
