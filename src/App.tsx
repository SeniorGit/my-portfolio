import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from "react"
import type { ComponentType } from "react"
import { BrowserRouter, Navigate, Routes, Route, useLocation } from "react-router-dom"
import Home from "./pages/home"
import { scrollToTarget } from "@/lib/scroll"
import { PAGES, SITE } from "@/lib/seo"
import { canTellStory, detectMode } from "@/gl/capability"

const SmoothScroll = lazy(() => import("@/components/SmoothScroll").then((m) => ({ default: m.SmoothScroll })))
const Cursor = lazy(() => import("@/components/Cursor").then((m) => ({ default: m.Cursor })))
const ScrollProgress = lazy(() => import("@/components/ScrollProgress").then((m) => ({ default: m.ScrollProgress })))
const AllProjects = lazy(() => import("./pages/allproject"))

const GLCanvas = lazy<ComponentType>(() =>
  import("./gl/GLCanvas").catch(() => {
    document.documentElement.dataset.gl = "off"
    return { default: () => null }
  })
)

function GL() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const go = () => setOn(true)
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(go, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(go, 200)
    return () => window.clearTimeout(id)
  }, [])
  return on ? (
    <Suspense fallback={null}>
      <GLCanvas />
    </Suspense>
  ) : null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    scrollToTarget(0, true)
  }, [pathname])
  return null
}

function Meta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = PAGES[pathname as keyof typeof PAGES] ?? PAGES["/"]
    document.title = page.title
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description)
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE + page.path)
  }, [pathname])
  return null
}

function Site() {
  const { pathname } = useLocation()
  const [story, setStory] = useState(canTellStory)
  const onStoryFail = useCallback(() => setStory(false), [])
  const telling = story && pathname === "/"
  const drawn = telling || pathname === "/project"
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {!drawn && (
        <>
          <Suspense fallback={null}>
            <SmoothScroll />
            <Cursor />
            <ScrollProgress />
          </Suspense>
          {detectMode() === "gl" && <GL />}
        </>
      )}
      <ScrollToTop />
      <Meta />
      <Routes>
        <Route path="/" element={<Home story={story} onStoryFail={onStoryFail} />} />
        <Route
          path="/project"
          element={
            <Suspense fallback={null}>
              <AllProjects />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Site />
    </BrowserRouter>
  )
}

export default App
