export interface Frame {
  t: number
  vw: number
  vh: number
  velocity: number
  pointer: { x: number; y: number }
  strength: number
}

export interface Plane {
  update(f: Frame): void
  dispose(): void
}
