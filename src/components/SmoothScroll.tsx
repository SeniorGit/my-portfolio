import { useEffect } from "react"
import Lenis from "lenis"
import { gsap, ScrollTrigger, prefersReducedMotion, runFrameHooks } from "@/lib/motion"
import { setLenis } from "@/lib/scroll"

export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({ lerp: 0.1 })
    setLenis(lenis)
    lenis.on("scroll", ScrollTrigger.update)
    const tick = (t: number) => {
      lenis.raf(t * 1000)
      runFrameHooks(t)
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      setLenis(null)
    }
  }, [])
  return null
}
