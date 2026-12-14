import { projectPath, projectsPath, type Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { Icon, ProjectCard, Tags } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { TitleText } from '../components/TitleText'

const projectThumbnails = import.meta.glob<string>('../assets/project-thumbnails/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
})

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
    <p className="eyebrow">{copy.portfolio}</p><h1 data-back-to-top-after><TitleText>{copy.allProjects}</TitleText></h1>
    <div className="project-grid grid">{projects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
  </section>
}

function ProjectNavLink({ project, direction }: { project: Project; direction: 'previous' | 'next' }) {
  const copy = useCopy()
  const thumbnail = projectThumbnails[`../assets/project-thumbnails/${project.slug}.jpg`] ?? project.image

  return <Link className={`project-nav-link project-nav-${direction}`} href={projectPath(project.slug)} rel={direction === 'previous' ? 'prev' : 'next'}>
    <Icon name={direction} size={20} />
    <img src={thumbnail} alt="" loading="lazy" width={120} height={60} />
    <span><span className="eyebrow">{direction === 'previous' ? copy.previousProject : copy.nextProject}</span><strong>{project.title}</strong></span>
  </Link>
}

export function ProjectDetailsPage({ project, previous, next }: { project: Project; previous?: Project; next?: Project }) {
  const copy = useCopy()
  const links = [
    { label: copy.demo, url: externalUrl(project.demo) },
    { label: copy.repository, url: externalUrl(project.repository) },
    { label: copy.website, url: externalUrl(project.website) },
  ]
  return <article className="frame inner-page">
    <Link className="inline-flex items-center gap-2 all-projects" href={projectsPath}><Icon name="previous" size={14} /> {copy.backProjects}</Link>
    <h1><TitleText>{project.title}</TitleText></h1>
    <p className="lead">{project.description}</p>
    <div className="detail-cover" data-back-to-top-after>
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
    {(previous || next) && <nav className="project-nav" aria-label={copy.projectNavigation}>
      {previous && <ProjectNavLink project={previous} direction="previous" />}
      {next && <ProjectNavLink project={next} direction="next" />}
    </nav>}
  </article>
}
