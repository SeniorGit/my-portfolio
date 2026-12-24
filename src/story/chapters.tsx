import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { CAREER } from "@/lib/career"
import { featuredProjects, practiceProjects } from "@/lib/projects"

interface Chapter {
  id: string
  from: number
  to: number
  title: string
  body: ReactNode
  top?: boolean
  right?: boolean
}

const out = { target: "_blank", rel: "noopener noreferrer" }

export const CHAPTERS: Chapter[] = [
  {
    id: "start",
    from: 0,
    to: 0.0282,
    top: true,
    title: "I build software for things that move.",
    body: (
      <p>
        I'm Alfito Nur Fadhila, a fullstack and mobile developer at MODA. These are two of my projects: one moves goods,
        the other moves people.
      </p>
    ),
  },
  {
    id: "trips",
    from: 0.0354,
    to: 0.0773,
    top: true,
    title: "First, the goods",
    body: (
      <p>
        <strong>Trip Planning System for TMMIN</strong>, Toyota's manufacturing company in Indonesia. I designed and
        built this web app to plan the trucks that carry its goods.
      </p>
    ),
  },
  {
    id: "volume",
    from: 0.0845,
    to: 0.1199,
    top: true,
    title: "Every pallet takes up space",
    body: <p>So the system manages load volume. Each trip is planned around what the truck has to carry.</p>,
  },
  {
    id: "stack",
    from: 0.143,
    to: 0.19,
    title: "Look inside",
    body: <p>React in front, Node.js and Koa behind it, PostgreSQL for the data. That is what the system runs on.</p>,
  },
  {
    id: "moda",
    from: 0.1971,
    to: 0.2301,
    title: "Trip planned, wings down",
    body: (
      <p>
        I built it as a fullstack developer at <strong>PT Mobilitas Digital Indonesia (MODA)</strong>, on contract since
        October 2026.
      </p>
    ),
  },
  {
    id: "schedule",
    from: 0.2723,
    to: 0.3099,
    title: "Every truck has a time",
    body: <p>The plan covers each day's arrivals, at the suppliers and at the final destinations.</p>,
  },
  {
    id: "shifts",
    from: 0.3171,
    to: 0.3518,
    right: true,
    title: "Every shift has its share",
    body: <p>The system balances the workload across shifts, so the trucks do not all land on one team.</p>,
  },
  {
    id: "kadou",
    from: 0.3901,
    to: 0.424,
    top: true,
    title: "Then, the people",
    body: (
      <p>
        <strong>Kadou</strong> is a shuttle service in Jakarta. At MODA I work on it as a fullstack and mobile
        developer.
      </p>
    ),
  },
  {
    id: "ride",
    from: 0.4316,
    to: 0.4948,
    title: "Someone needs a ride",
    body: (
      <p>They pick a route, book a seat and wait at the pick-up point. I build the mobile side with React Native.</p>
    ),
  },
  {
    id: "lights",
    from: 0.5165,
    to: 0.5583,
    right: true,
    title: "One red light, twelve shuttles",
    body: <p>Each one has its own people and its own way to go.</p>,
  },
  {
    id: "city",
    from: 0.5918,
    to: 0.6565,
    right: true,
    title: "Green. Into the city",
    body: <p>They split up at every junction. This one is on its way to SCBD.</p>,
  },
  {
    id: "avenue",
    from: 0.666,
    to: 0.7345,
    right: true,
    title: "Past the landmarks",
    body: <p>Bundaran HI, then the stadium at GBK, and the office towers are next.</p>,
  },
  {
    id: "jakarta",
    from: 0.8042,
    to: 0.8345,
    title: "Kadou is in Jakarta",
    body: (
      <>
        <p>Its office shuttles link homes and business districts in and around the city.</p>
        <p>
          <a href="https://www.kadou.id/" {...out}>
            Visit kadou.id
          </a>
        </p>
      </>
    ),
  },
  {
    id: "about",
    from: 0.842,
    to: 0.8868,
    title: "Who built this",
    body: (
      <>
        <p>I studied Computer Science at Telkom University, and fullstack work is what I kept carrying.</p>
        <p>
          I work with TypeScript, React, React Native, Next.js, Node.js, Koa, PostgreSQL and MySQL, plus Git and
          Postman.
        </p>
      </>
    ),
  },
  {
    id: "career",
    from: 0.8948,
    to: 0.9355,
    title: "My road so far",
    body: (
      <ol className="story-career">
        {CAREER.map((job) => (
          <li key={job.role}>
            <strong>{job.role}</strong>
            <span>{job.period}</span>
            <span>{job.company}</span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    id: "projects",
    from: 0.9429,
    to: 0.97,
    title: "Side roads",
    body: (
      <>
        <p>Things I built on my own to practice, from a full task manager to small games.</p>
        <ul>
          {[...featuredProjects, ...practiceProjects].map((p) => (
            <li key={p.id}>
              <a href={p.liveUrl} {...out}>
                {p.title}
              </a>
            </li>
          ))}
        </ul>
        <p>
          <Link to="/project">See all projects</Link>
        </p>
      </>
    ),
  },
  {
    id: "contact",
    from: 0.9767,
    to: 1,
    title: "Where to next?",
    body: (
      <>
        <p>I'm open to frontend and fullstack opportunities.</p>
        <p className="story-mail">
          <a href="mailto:alfitofadhil73@gmail.com">alfitofadhil73@gmail.com</a>
        </p>
        <p>
          <a href="https://www.linkedin.com/in/alfitofadhil-dev/" {...out}>
            LinkedIn
          </a>
          <a href="https://github.com/SeniorGit" {...out}>
            GitHub
          </a>
        </p>
      </>
    ),
  },
]
