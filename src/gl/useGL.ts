import { useEffect, useRef } from "react"
import { registry } from "./registry"

export function useGL<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) return
    registry.add(el)
    return () => registry.remove(el)
  }, [enabled])
  return ref
}
