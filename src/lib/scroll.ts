import type Lenis from "lenis"

let lenis: Lenis | null = null
export const setLenis = (l: Lenis | null) => {
  lenis = l
}
export const getLenis = () => lenis

export function scrollToTarget(target: string | number, immediate = false) {
  if (lenis) lenis.scrollTo(target, { offset: -64, immediate, duration: 1.2 })
  else if (typeof target === "number") window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" })
  else document.querySelector(target)?.scrollIntoView({ behavior: immediate ? "auto" : "smooth" })
}
