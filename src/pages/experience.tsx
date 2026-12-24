import { RevealOnScroll } from "@/components/RevealOnScroll"
import { SectionHeader } from "@/components/ui/section-header"
import { Container } from "@/components/ui/container"
import { Tag } from "@/components/ui/tag"

const EXPERIENCES = [
  {
    id: 1,
    company: "PT Mobilitas Digital Indonesia (MODA)",
    role: "Fullstack Developer — Contract",
    period: "Oct 2026 – Present",
    achievements: [
      "Designed and developed the Trip Planning System for TMMIN, a web app to manage daily truck arrivals to suppliers and final destinations, including load volume management and workload balancing across work shifts.",
      "Work on Kadou, a shuttle service in Jakarta, as a fullstack and mobile developer, building the mobile side with React Native.",
    ],
    tech: ["React", "React Native", "Node.js", "PostgreSQL", "Git", "Koa", "Postman"],
  },
  {
    id: 2,
    company: "PT Mobilitas Digital Indonesia (MODA)",
    role: "Internship",
    period: "Nov 2025 – Oct 2026",
    achievements: [],
    tech: [],
  },
]

export function Experience() {
  return (
    <section id="experience" className="border-t border-border py-section">
      <Container>
        <SectionHeader index="03" eyebrow="Experience" title="Work Experience" />

        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {EXPERIENCES.map((exp) => (
              <RevealOnScroll key={exp.id}>
                <article className="grid gap-4 border-t border-border py-10 first:border-t-0 first:pt-0 md:grid-cols-[10rem_1fr] md:gap-8">
                  <p className="label pt-1.5">{exp.period}</p>
                  <div>
                    <h3 className="font-display text-3xl text-foreground">{exp.company}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{exp.role}</p>
                    <ul className="mt-5 space-y-3 text-muted-foreground">
                      {exp.achievements.map((a) => (
                        <li key={a} className="flex gap-3">
                          <span aria-hidden="true" className="mt-3 h-px w-4 shrink-0 bg-foreground" />
                          {a}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6 flex flex-wrap gap-1.5">
                      {exp.tech.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
