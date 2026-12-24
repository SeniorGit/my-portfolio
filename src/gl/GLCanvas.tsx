import { useEffect, useRef } from "react"
import * as THREE from "three"
import { onFrame } from "@/lib/motion"
import { getLenis } from "@/lib/scroll"
import { registry } from "./registry"
import { ImagePlane } from "./ImagePlane"
import { FieldPlane } from "./FieldPlane"
import type { Frame, Plane } from "./types"

const off = () => {
  document.documentElement.dataset.gl = "off"
}

export default function GLCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" })
    } catch {
      off()
      return
    }
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10)
    const frame: Frame = {
      t: 0,
      vw: 1,
      vh: 1,
      velocity: 0,
      pointer: { x: -9999, y: -9999 },
      strength: window.matchMedia("(pointer: coarse)").matches ? 0.4 : 1,
    }
    const planes = new Map<HTMLElement, Plane>()

    const resize = () => {
      frame.vw = window.innerWidth
      frame.vh = window.innerHeight
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.setSize(frame.vw, frame.vh, false)
      camera.left = -frame.vw / 2
      camera.right = frame.vw / 2
      camera.top = frame.vh / 2
      camera.bottom = -frame.vh / 2
      camera.updateProjectionMatrix()
    }

    const detach = registry.attach({
      add(el) {
        if (planes.has(el)) return
        planes.set(el, el instanceof HTMLImageElement ? new ImagePlane(scene, el) : new FieldPlane(scene, el))
      },
      remove(el) {
        planes.get(el)?.dispose()
        planes.delete(el)
      },
    })

    let v = 0
    const stopFrame = onFrame((t) => {
      v += ((getLenis()?.velocity ?? 0) - v) * 0.12
      frame.t = t
      frame.velocity = Math.max(-0.1, Math.min(0.1, v * 0.003))
      planes.forEach((p) => p.update(frame))
      renderer.render(scene, camera)
    })

    const onMove = (e: PointerEvent) => {
      frame.pointer.x = e.clientX
      frame.pointer.y = e.clientY
    }
    const onLeave = () => {
      frame.pointer.x = frame.pointer.y = -9999
    }
    const onLost = (e: Event) => {
      e.preventDefault()
      off()
    }

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onMove, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)
    canvas.addEventListener("webglcontextlost", onLost)

    return () => {
      stopFrame()
      detach()
      planes.forEach((p) => p.dispose())
      planes.clear()
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
      canvas.removeEventListener("webglcontextlost", onLost)
      renderer.dispose()
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 size-full" />
}
