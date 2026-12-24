interface Sink {
  add(el: HTMLElement): void
  remove(el: HTMLElement): void
}

const targets = new Set<HTMLElement>()
let sink: Sink | null = null

export const registry = {
  add(el: HTMLElement) {
    targets.add(el)
    sink?.add(el)
  },
  remove(el: HTMLElement) {
    targets.delete(el)
    sink?.remove(el)
  },
  attach(s: Sink) {
    sink = s
    targets.forEach((el) => s.add(el))
    return () => {
      sink = null
    }
  },
}
