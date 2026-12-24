import { FaGithub, FaLinkedin } from "react-icons/fa"
import { RevealOnScroll } from "@/components/RevealOnScroll"
import { SectionHeader } from "@/components/ui/section-header"
import { Container } from "@/components/ui/container"
import { SocialLink } from "@/components/SocialLink"

const EMAIL = "alfitofadhil73@gmail.com"

export function Contact() {
  return (
    <section id="contact" className="border-t border-border py-section">
      <Container>
        <SectionHeader
          index="06"
          eyebrow="Contact"
          title="Get in Touch"
          description="Open to frontend/fullstack opportunities — feel free to reach out."
        />
        <RevealOnScroll delayMs={80}>
          <div className="flex flex-col items-start gap-10 lg:flex-row lg:items-end lg:justify-between">
            <a
              href={`mailto:${EMAIL}`}
              data-cursor
              className="break-all font-display text-[clamp(1.75rem,6vw,5rem)] leading-tight text-foreground underline decoration-border decoration-1 underline-offset-8 transition-colors duration-300 hover:decoration-foreground"
            >
              {EMAIL}
            </a>
            <div className="flex gap-3">
              <SocialLink href="https://github.com/SeniorGit" label="GitHub" icon={FaGithub} />
              <SocialLink
                href="https://www.linkedin.com/in/alfitofadhil-dev/"
                label="LinkedIn"
                icon={FaLinkedin}
              />
            </div>
          </div>
        </RevealOnScroll>
      </Container>
    </section>
  )
}
