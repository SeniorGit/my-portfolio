import type { MouseEvent } from "react"
import { Link } from "react-router-dom"
import "./story.css"

const NAV = [
  { id: "trips", label: "Trips" },
  { id: "kadou", label: "Kadou" },
  { id: "about", label: "About" },
  { id: "career", label: "Career" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
]

export function StoryBar({ go, here }: { go?: (id: string) => void; here?: string }) {
  const link = (id: string) => ({
    to: `/#${id}`,
    onClick: (e: MouseEvent) => {
      if (!go || e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      go(id)
    },
  })
  return (
    <header className="story-bar">
      <Link {...link("start")} aria-label="Alfito Nur Fadhila, to the start">
        Alfito<span> Nur Fadhila</span>
      </Link>
      <nav aria-label="Chapters">
        {NAV.map((n) => (
          <Link key={n.id} {...link(n.id)} data-stop={n.id} aria-current={here === n.id ? "true" : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
