import * as THREE from "three"

export function governor(renderer: THREE.WebGLRenderer, ratio: number) {
  let sum = 0,
    count = 0,
    was = 0,
    sparse = false,
    odd = false
  renderer.setPixelRatio(ratio)
  return {
    rest() {
      sum = count = 0
    },
    watch(ms: number) {
      if (ms > 100) return
      sum += ms
      if (++count < 40) return
      const mean = sum / count
      sum = count = 0
      if (sparse || mean < 23) return
      if (was && mean > was * 0.92) {
        sparse = true
        renderer.shadowMap.autoUpdate = false
        ratio = Math.min(ratio / 0.8, devicePixelRatio)
      } else if (ratio > 0.95) {
        ratio *= 0.8
        was = mean
      } else return
      renderer.setPixelRatio(ratio)
    },
    shadows() {
      odd = !odd
      if (sparse && odd) renderer.shadowMap.needsUpdate = true
    },
  }
}

export function uploader(renderer: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.Camera) {
  const waiting: THREE.Object3D[] = []
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) waiting.push(o)
  })
  return () => {
    if (!waiting.length) return false
    const undo: (() => void)[] = []
    for (const m of waiting.splice(0, 24)) {
      const { frustumCulled } = m
      m.frustumCulled = false
      undo.push(() => (m.frustumCulled = frustumCulled))
      for (let o: THREE.Object3D | null = m; o; o = o.parent) {
        const q = o
        if (q.visible) continue
        q.visible = true
        undo.push(() => (q.visible = false))
      }
    }
    renderer.render(scene, cam)
    undo.forEach((f) => f())
    return true
  }
}
