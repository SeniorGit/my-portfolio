export type Mode = "gl" | "css"

export interface Env {
  webgl: boolean
  reducedMotion: boolean
  cores: number
}

export const decideMode = (e: Env): Mode => (e.webgl && !e.reducedMotion && e.cores > 4 ? "gl" : "css")

export const decideStory = (e: Env) => e.webgl && !e.reducedMotion

let cached: Env | undefined

function probe(): Env {
  if (cached) return cached
  if (typeof window === "undefined") return { webgl: false, reducedMotion: false, cores: 0 }
  let webgl = false
  try {
    const gl = document.createElement("canvas").getContext("webgl2")
    webgl = !!gl
    gl?.getExtension("WEBGL_lose_context")?.loseContext()
  } catch {
    webgl = false
  }
  cached = {
    webgl,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    cores: navigator.hardwareConcurrency ?? 0,
  }
  return cached
}

export const detectMode = (): Mode => decideMode(probe())
export const canTellStory = () => decideStory(probe())
