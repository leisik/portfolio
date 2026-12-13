import type { Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { Icon, ProjectCard, Tags } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { TitleText } from '../components/TitleText'

function externalUrl(value?: string | null) {
  try {
    const url = new URL(value ?? '')
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export function ProjectsPage({ projects }: { projects: Project[] }) {
  const copy = useCopy()
  return <section className="frame inner-page">
    <p className="eyebrow">{copy.portfolio}</p><h1><TitleText>{copy.allProjects}</TitleText></h1>
    <div className="project-grid grid">{projects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
  </section>
}

export function ProjectDetailsPage({ project, next }: { project: Project; next: Project }) {
  const copy = useCopy()
  const links = [
    { label: copy.demo, url: externalUrl(project.demo) },
    { label: copy.repository, url: externalUrl(project.repository) },
    { label: copy.website, url: externalUrl(project.website) },
  ]
  return <article className="frame inner-page">
    <Link className="inline-flex items-center gap-2 all-projects" href="/projects"><Icon name="previous" size={14} /> {copy.backProjects}</Link>
    <h1><TitleText>{project.title}</TitleText></h1>
    <p className="lead">{project.description}</p>
    <div className="detail-cover">
      <img src={project.image} alt={format(copy.coverAlt, { title: project.title })} width={project.imageWidth} height={project.imageHeight} />
    </div>
    <div className="detail-content">
      {project.overview && <section><h2><TitleText>{copy.overview}</TitleText></h2><p>{project.overview}</p></section>}
      {project.problem && project.solution && <section><h2><TitleText>{copy.problemSolution}</TitleText></h2><p>{project.problem}</p><p>{project.solution}</p></section>}
      <section><h2><TitleText>{copy.myRole}</TitleText></h2><p>{project.role}</p></section>
      <section><h2><TitleText>{copy.stack}</TitleText></h2><Tags project={project} /></section>
      {project.features?.length && <section><h2><TitleText>{copy.features}</TitleText></h2><ul className="feature-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
      {project.screenshots?.length && <section><h2><TitleText>{copy.screenshots}</TitleText></h2>{project.screenshots.map(({ src, alt }) => <img key={src} src={src} alt={alt} loading="lazy" />)}</section>}
      <div className="flex flex-wrap gap-3">{links.map(({ label, url }) => url && <a key={label} className="button button-outline inline-flex items-center gap-2" href={url}>{label}<Icon name="up" size={14} /></a>)}</div>
    </div>
    <Link className="next-project flex items-center justify-between" href={`/projects/${next.slug}`}><span><span className="eyebrow">{copy.nextProject}</span><strong>{next.title}</strong></span><Icon name="arrow" size={24} /></Link>
  </article>
}

export function NotFoundPage() {
  const copy = useCopy()
  return <section className="frame inner-page">
    <p className="eyebrow">404</p><h1><TitleText>{copy.notFound}</TitleText></h1>
    <p className="lead">{copy.notFoundMessage}</p>
    <Link className="button button-dark inline-flex items-center gap-2" href="/">{copy.backHome} <Icon name="arrow" size={15} /></Link>
  </section>
}
