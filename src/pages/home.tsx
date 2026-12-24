import { lazy, Suspense } from "react"
import { Story } from "@/story/Story"

const PlainHome = lazy(() => import("./plain-home"))

export default function Home({ story, onStoryFail }: { story: boolean; onStoryFail: () => void }) {
  if (story) return <Story onFail={onStoryFail} />
  return (
    <Suspense fallback={null}>
      <PlainHome />
    </Suspense>
  )
}
