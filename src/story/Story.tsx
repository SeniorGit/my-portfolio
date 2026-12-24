import { useEffect, useRef, useState } from "react"
import type { FocusEvent } from "react"
import { CHAPTERS } from "./chapters"
import { StoryBar } from "./StoryBar"
import "./story.css"

function goTo(id: string, behavior: ScrollBehavior = "smooth") {
  const c = CHAPTERS.find((q) => q.id === id)
  if (!c) return
  const at = c.from <= 0 ? 0 : c.to >= 1 ? 1 : (c.from + c.to) / 2
  window.scrollTo({ top: at * (document.documentElement.scrollHeight - window.innerHeight), behavior })
}

export function Story({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let live = true
    let stop: (() => void) | undefined
    document.fonts
      .load('900 40px "Geist Variable"')
      .catch((err) => console.error("Story font did not load, using the fallback", err))
      .then(() => import("./world/engine"))
      .then(({ mountStory }) => {
        if (!live || !root.current) return
        goTo(window.location.hash.slice(1), "auto")
        stop = mountStory(root.current, () => live && setReady(true))
      })
      .catch((err) => {
        console.error("Story could not start, showing the plain page", err)
        if (live) onFail()
      })
    return () => {
      live = false
      stop?.()
    }
  }, [onFail])

  const reveal = (e: FocusEvent<HTMLElement>) => {
    const chapter = e.target.closest<HTMLElement>("[data-from]")
    if (chapter && Number(getComputedStyle(chapter).opacity) < 0.5) goTo(chapter.id, "auto")
  }

  return (
    <div ref={root} className="story" data-ready={ready}>
      <StoryBar go={goTo} />
      <main id="main" onFocus={reveal}>
        {CHAPTERS.map((c, i) => {
          const Title = i === 0 ? "h1" : "h2"
          return (
            <section
              key={c.id}
              id={c.id}
              data-from={c.from}
              data-to={c.to}
              className={c.top ? "story-cap story-top" : c.right ? "story-cap story-right" : "story-cap"}
            >
              <Title>{c.title}</Title>
              {c.body}
            </section>
          )
        })}
      </main>
    </div>
  )
}
