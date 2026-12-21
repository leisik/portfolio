import { useContext, useState, useSyncExternalStore } from 'react'
import { projectPath, projectsPath, type Project } from '../data/projects'
import { format } from '../data/language'
import { LanguageContext, useCopy } from '../components/language-context'
import { Icon, ProjectCard, Tags } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { goBack } from '../components/route-state'
import { ProjectStories } from '../components/ProjectStories'
import { TitleText } from '../components/TitleText'

const projectThumbnails = import.meta.glob<string>('../assets/project-thumbnails/*.jpg', {
  eager: true,
  import: 'default',
  query: '?url',
})

const phoneQuery = '(max-width: 740px)'
function usePhone() {
  return useSyncExternalStore(
    (callback) => {
      const query = matchMedia(phoneQuery)
      query.addEventListener('change', callback)
      return () => query.removeEventListener('change', callback)
    },
    () => matchMedia(phoneQuery).matches,
    () => false,
  )
}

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
    <h2 className="visually-hidden">{copy.allProjects}</h2>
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

export function ProjectDetailsPage({ project, projects, previous, next }: { project: Project; projects: Project[]; previous?: Project; next?: Project }) {
  const copy = useCopy()
  const language = useContext(LanguageContext)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [storiesOpen, setStoriesOpen] = useState(false)
  const screenshotUrl = usePhone() && project.mobileImage ? project.mobileImage : project.image
  const { start, end } = project.createdAt
  const dateFormatter = new Intl.DateTimeFormat(language, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const projectDates = dateFormatter.formatRange(new Date(`${start}-01T00:00:00Z`), new Date(`${end}-01T00:00:00Z`))
  const demoUrl = externalUrl(project.demo)
  const siteUrl = externalUrl(project.website) ?? demoUrl
  const previewUrl = project.livePreview ? siteUrl : null
  const links = [
    { label: copy.demo, url: demoUrl === siteUrl ? null : demoUrl },
    { label: copy.repository, url: externalUrl(project.repository) },
  ]
  return <article className="frame inner-page">
    <Link className="detail-back" href={projectsPath} onClick={(event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      goBack()
    }}><Icon name="previous" size={14} /> {copy.back}</Link>
    <header className="detail-header">
      <div>
        <h1><TitleText>{project.title}</TitleText></h1>
        <p className="lead">{project.description}</p>
        <dl className="detail-meta">
          {project.projectType && <div><dt className="eyebrow">{copy.projectType}</dt><dd>{copy.projectTypes[project.projectType]}</dd></div>}
          <div><dt className="eyebrow">{copy.projectDates}</dt><dd>{projectDates}</dd></div>
        </dl>
      </div>
      <div className="detail-preview-actions flex flex-wrap gap-3">
        <button className="button button-outline inline-flex items-center gap-2" type="button" onClick={() => setStoriesOpen(true)}>{copy.watchStories}<Icon name="play" size={14} /></button>
        {siteUrl && <a className={`button ${previewUrl ? 'button-outline' : 'button-dark'} detail-open-site inline-flex items-center gap-2`} href={siteUrl} target="_blank" rel="noopener noreferrer">{copy.openSite}<Icon name="up" size={14} /></a>}
        {previewUrl ? <button className="button button-dark detail-preview-toggle inline-flex items-center gap-2" type="button" aria-expanded={previewOpen} aria-controls="project-media" onClick={() => setPreviewOpen((open) => !open)}>
          {previewOpen ? copy.hidePreview : copy.livePreview}<Icon name={previewOpen ? 'close' : 'monitor'} size={14} />
        </button> : !siteUrl && <a className="button button-dark inline-flex items-center gap-2" href={screenshotUrl} target="_blank" rel="noopener noreferrer">{copy.viewScreenshot}<Icon name="up" size={14} /></a>}
      </div>
    </header>
    {storiesOpen && <ProjectStories projects={projects} startIndex={Math.max(0, projects.findIndex((item) => item.id === project.id))} onClose={() => setStoriesOpen(false)} />}
    <div id="project-media" data-back-to-top-after>
      {previewOpen && previewUrl ? <iframe
        className="detail-preview-frame"
        src={previewUrl}
        title={format(copy.livePreviewTitle, { title: project.title })}
        sandbox="allow-scripts allow-same-origin"
      /> : <div className="detail-cover">
        <img src={project.image} alt={project.coverAlt ?? format(copy.coverAlt, { title: project.title })} width={project.imageWidth} height={project.imageHeight} />
      </div>}
    </div>
    <div className="detail-content">
      {project.problem && project.solution && <section><h2><TitleText>{copy.problemSolution}</TitleText></h2><p>{project.problem}</p><p>{project.solution}</p></section>}
      {project.roleBreakdown ? <>
        <section><h2><TitleText>{copy.problem}</TitleText></h2><p>{project.roleBreakdown.problem}</p></section>
        <section><h2><TitleText>{copy.whatIDid}</TitleText></h2><ul className="feature-list">{project.roleBreakdown.actions.map((action) => <li key={action}>{action}</li>)}</ul></section>
        <section><h2><TitleText>{copy.results}</TitleText></h2><ul className="feature-list">{project.roleBreakdown.results.map((result) => <li key={result}>{result}</li>)}</ul></section>
      </> : project.role && <section><h2><TitleText>{copy.myRole}</TitleText></h2><p>{project.role}</p></section>}
      <section><h2><TitleText>{copy.stack}</TitleText></h2><Tags project={project} /></section>
      {project.features?.length && <section><h2><TitleText>{copy.features}</TitleText></h2><ul className="feature-list">{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
      {project.screenshots?.length && <section><h2><TitleText>{copy.screenshots}</TitleText></h2>{project.screenshots.map(({ src, alt }) => <img key={src} src={src} alt={alt} loading="lazy" />)}</section>}
      {links.some(({ url }) => url) && <div className="flex flex-wrap gap-3">{links.map(({ label, url }) => url && <a key={label} className="button button-outline inline-flex items-center gap-2" href={url}>{label}<Icon name="up" size={14} /></a>)}</div>}
    </div>
    {(previous || next) && <nav className="project-nav" aria-label={copy.projectNavigation}>
      {previous && <ProjectNavLink project={previous} direction="previous" />}
      {next && <ProjectNavLink project={next} direction="next" />}
    </nav>}
  </article>
}
