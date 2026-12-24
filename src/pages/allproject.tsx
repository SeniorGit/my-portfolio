import { Link } from "react-router-dom"
import { StoryBar } from "@/story/StoryBar"
import { featuredProjects, practiceProjects } from "@/lib/projects"
import type { Project } from "@/lib/projects"
import tripsScene from "@/assets/scene-trips.jpg"
import kadouScene from "@/assets/scene-kadou.jpg"
import "@/story/projects.css"

const WORK = [
  {
    chapter: "trips",
    title: "Trip Planning System",
    image: tripsScene,
    alt: "A wingbox truck with its side open, loaded with car parts and boxes",
    text: "For TMMIN, Toyota's manufacturing company in Indonesia. A web app that plans the trucks that carry its goods: load volume, arrival times and shifts.",
    tech: "React, Node.js, Koa, PostgreSQL",
  },
  {
    chapter: "kadou",
    title: "Kadou",
    image: kadouScene,
    alt: "White Kadou shuttles driving past a landmark in Jakarta",
    text: "A shuttle service in Jakarta. I work on it at MODA as a fullstack and mobile developer, and build the mobile side with React Native.",
  },
]

const out = { target: "_blank", rel: "noopener noreferrer" }

function Links({ project }: { project: Project }) {
  return (
    <p className="sp-links">
      {project.liveUrl && (
        <a href={project.liveUrl} {...out} aria-label={`Open ${project.title}`}>
          Open it
        </a>
      )}
      {project.sourceUrl && (
        <a href={project.sourceUrl} {...out} aria-label={`Source code of ${project.title}`}>
          Source code
        </a>
      )}
    </p>
  )
}

export default function AllProjects() {
  return (
    <div className="story-page">
      <StoryBar here="projects" />
      <main id="main">
        <section className="sp-work">
          <h1>Everything I have on the road</h1>
          <div className="sp-pair">
            {WORK.map((w) => (
              <article key={w.chapter} className={`sp-${w.chapter}`}>
                <img src={w.image} alt={w.alt} width={1200} height={750} />
                <div>
                  <h2>{w.title}</h2>
                  <p>{w.text}</p>
                  {w.tech && <p>Built with {w.tech}.</p>}
                  <p className="sp-links">
                    <Link to={`/#${w.chapter}`}>Watch its story</Link>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="sp-own">
          <h2>Side roads</h2>
          <p>Things I built on my own to practice.</p>
          {featuredProjects.map((p) => (
            <article key={p.id} className="sp-main">
              <img src={p.image} alt={`${p.title} on a laptop and a phone`} width={800} height={500} loading="lazy" />
              <div>
                <h3>{p.title}</h3>
                <p>{p.problem}</p>
                <p>{p.solution}</p>
                <p>{p.decision}</p>
                <p>Built with {p.tech.join(", ")}.</p>
                <Links project={p} />
              </div>
            </article>
          ))}
          <div className="sp-grid">
            {practiceProjects.map((p) => (
              <article key={p.id}>
                <img src={p.image} alt={`${p.title} on a laptop and a phone`} width={640} height={400} loading="lazy" />
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <Links project={p} />
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
