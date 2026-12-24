import { Parallax } from "@/components/Parallax"
import { ImageCurtain } from "@/components/ImageCurtain"
import { detectMode } from "@/gl/capability"
import { useGL } from "@/gl/useGL"
import type { Project } from "@/lib/projects"

interface ProjectImageProps {
  project: Project
  variant: "featured" | "practice"
}

export function ProjectImage({ project, variant }: ProjectImageProps) {
  const gl = detectMode() === "gl"
  const ref = useGL<HTMLImageElement>(gl)
  const alt = `${project.title} screenshot`
  const featured = variant === "featured"
  const size = featured ? { width: 800, height: 500 } : { width: 640, height: 400 }

  if (gl) {
    const frame = (
      <div className="overflow-hidden rounded-sm border border-border">
        <img
          ref={ref}
          data-gl-img
          src={project.image}
          alt={alt}
          {...size}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover"
        />
      </div>
    )
    return project.liveUrl ? (
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="view"
        aria-label={`${project.title}: open live demo`}
        className="block"
      >
        {frame}
      </a>
    ) : (
      frame
    )
  }

  if (!featured) {
    return (
      <div className="overflow-hidden rounded-sm border border-border">
        <img
          src={project.image}
          alt={alt}
          {...size}
          loading="lazy"
          className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </div>
    )
  }

  return (
    <ImageCurtain className="rounded-sm border border-border">
      <Parallax distance={14}>
        <img
          src={project.image}
          alt={alt}
          {...size}
          loading="lazy"
          className="aspect-[16/10] w-full scale-105 object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
      </Parallax>
    </ImageCurtain>
  )
}
