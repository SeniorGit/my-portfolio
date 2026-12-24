import { useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  SiReact,
  SiNodedotjs,
  SiNextdotjs,
  SiPostgresql,
  SiKoa,
  SiTypescript,
  SiMysql,
  SiPostman,
  SiGit,
} from "react-icons/si"
import { SectionHeader } from "@/components/ui/section-header"
import { Container } from "@/components/ui/container"
import { Button } from "@/components/ui/button"
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/motion"
import { cn } from "@/lib/utils"

const SKILLS = [
  { name: "TypeScript", icon: SiTypescript },
  { name: "React", icon: SiReact },
  { name: "React Native", icon: SiReact },
  { name: "Next.js", icon: SiNextdotjs },
  { name: "Node.js", icon: SiNodedotjs },
  { name: "Koa", icon: SiKoa },
  { name: "PostgreSQL", icon: SiPostgresql },
  { name: "MySQL", icon: SiMysql },
  { name: "Postman", icon: SiPostman },
  { name: "Git", icon: SiGit },
]

function Row({
  items,
  paused,
  reverse = false,
  decorative = false,
}: {
  items: typeof SKILLS
  paused: boolean
  reverse?: boolean
  decorative?: boolean
}) {
  const track = useRef<HTMLDivElement>(null)
  const tweenRef = useRef<gsap.core.Tween | null>(null)
  const still = prefersReducedMotion()

  useEffect(() => {
    tweenRef.current?.paused(paused)
  }, [paused])

  useLayoutEffect(() => {
    const el = track.current
    if (!el || still) return
    const ctx = gsap.context(() => {
      const tween = gsap.fromTo(
        el,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, ease: "none", duration: 40, repeat: -1 }
      )
      tweenRef.current = tween
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const boost = Math.min(Math.abs(self.getVelocity()) / 300, 5)
          gsap.to(tween, {
            timeScale: 1 + boost,
            duration: 0.15,
            overwrite: true,
            onComplete: () => {
              gsap.to(tween, { timeScale: 1, duration: 1.2, ease: "power2.out" })
            },
          })
        },
      })
    })
    return () => {
      tweenRef.current = null
      ctx.revert()
    }
  }, [reverse, still])

  const list = (hide: boolean) => (
    <ul aria-hidden={hide || undefined} className={cn("flex items-center gap-10 pr-10", still ? "flex-wrap" : "shrink-0")}>
      {items.map(({ name, icon: Icon }) => (
        <li key={name} className="flex items-center gap-4 whitespace-nowrap">
          <span className="font-display text-5xl text-foreground md:text-8xl">{name}</span>
          <Icon className="size-6 text-muted-foreground md:size-8" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )

  return (
    <div className="overflow-hidden">
      <div ref={track} className={cn("flex", !still && "w-max")}>
        {list(decorative)}
        {!still && list(true)}
      </div>
    </div>
  )
}

export function Skills() {
  const [paused, setPaused] = useState(false)
  return (
    <section id="skills" className="border-t border-border py-section">
      <Container>
        <SectionHeader index="02" eyebrow="Skills" title="Technical Skills" />
        {!prefersReducedMotion() && (
          <div className="mb-8">
            <Button variant="outline" className="min-h-11" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
              {paused ? "Resume Motion" : "Pause Motion"}
            </Button>
          </div>
        )}
      </Container>
      <div className="space-y-6 md:space-y-10">
        <Row items={SKILLS} paused={paused} />
        <Row items={[...SKILLS].reverse()} paused={paused} reverse decorative />
      </div>
    </section>
  )
}
