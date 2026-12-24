import { useEffect, useRef } from "react"
import { gsap, prefersReducedMotion } from "@/lib/motion"

export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = dot.current
    const tag = label.current
    if (!el || !tag || prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const follow = (node: HTMLElement) => ({
      x: gsap.quickTo(node, "x", { duration: 0.35, ease: "power3" }),
      y: gsap.quickTo(node, "y", { duration: 0.35, ease: "power3" }),
    })
    const d = follow(el)
    const l = follow(tag)
    const onMove = (e: PointerEvent) => {
      d.x(e.clientX)
      d.y(e.clientY)
      l.x(e.clientX)
      l.y(e.clientY)
      const target = e.target as Element | null
      const view = !!target?.closest('[data-cursor="view"]')
      const hot = !view && !!target?.closest("a, button, [data-cursor]")
      el.classList.toggle("is-view", view)
      gsap.to(el, { opacity: 1, scale: view ? 7 : hot ? 3.5 : 1, duration: 0.25, overwrite: "auto" })
      gsap.to(tag, { opacity: view ? 1 : 0, duration: 0.2, overwrite: "auto" })
    }
    const onLeave = () => gsap.to([el, tag], { opacity: 0, duration: 0.2 })
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    return () => {
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <span ref={label} className="cursor-label" aria-hidden="true">
        View
      </span>
    </>
  )
}
