import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { projectPath, type Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from './language-context'
import { Link } from './navigation'
import { openProject } from './project-transition'
import { navigateTo } from './route-state'

const iconPaths = {

  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  message: <path d="M20 5H4a2 2 0 0 0-2 2v12l5-3h13a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />,
  location: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  send: <path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2" />,
  mailCheck: <><path d="M11 18H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h15a2 2 0 0 1 2 2v4M3 7l8.5 6L20 7" /><circle cx="18" cy="17" r="5" /><path d="m15.75 17 1.5 1.5 3-3" /></>,

  code: <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18" />,
  monitor: <><rect x="3" y="3" width="18" height="13" rx="2" /><path d="M12 16v5m-4 0h8" /></>,
  server: <><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6.5h.01M7 17.5h.01m4-11h6m-6 11h6" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
  cloud: <path d="M6 18a4 4 0 1 1 .8-7.9 6 6 0 0 1 11.6 1.6A3.2 3.2 0 0 1 18 18H6Z" />,
  rocket: <><path d="M12 16c3.5-1.5 7-5 8-12-7 1-10.5 4.5-12 8l4 4Zm-4-4H5l-3 3 5 1m5 0v3l-3 3-1-5m-3 2-2 2" /><circle cx="15" cy="9" r="1" /></>,

  // Lucide icons. See public/licenses/lucide.txt.
  plug: <><path d="M12 22v-5" /><path d="M15 8V2" /><path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z" /><path d="M9 8V2" /></>,
  gauge: <><path d="m12 14 4-4" /><path d="M3.34 19a10 10 0 1 1 17.32 0" /></>,
  monitorSmartphone: <><path d="M10 14v4" /><path d="M18 5a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h7" /><path d="M7 18h4" /><rect x="15" y="9" width="7" height="12" rx="2" /></>,
  fileText: <><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></>,
  workflow: <><rect width="8" height="8" x="3" y="3" rx="2" /><path d="M7 11v4a2 2 0 0 0 2 2h4" /><rect width="8" height="8" x="13" y="13" rx="2" /></>,
  fileCheck: <><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="m9 15 2 2 4-4" /></>,
  clipboardList: <><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="M12 11h4" /><path d="M12 16h4" /><path d="M8 11h.01" /><path d="M8 16h.01" /></>,
  messagesSquare: <><path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" /></>,
  usersRound: <><path d="M18 21a8 8 0 0 0-16 0" /><circle cx="10" cy="8" r="5" /><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" /></>,

  moon: <path d="M20.9 13.4A9 9 0 0 1 10.6 3.1a9 9 0 1 0 10.3 10.3Z" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  pause: <path d="M8 5v14m8-14v14" />,
  play: <path d="m7 4 13 8-13 8Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  linkedin: <><path d="M5 9v11m5-11v11m0-7a4 4 0 0 1 8 0v7" /><circle cx="5" cy="5" r="1" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  arrowUp: <path d="M12 20V5m-6 6 6-6 6 6" />,
  up: <path d="M6 18 18 6M8 6h10v10" />,
  previous: <path d="m15 6-6 6 6 6" />,
  next: <path d="m9 6 6 6-6 6" />,
  laptop: <><rect x="4" y="4" width="16" height="12" rx="1" /><path d="m4 16-2 4h20l-2-4" /></>,
  layers: <><path d="m12 2 10 5-10 5L2 7l10-5Zm-7 9-3 2 10 5 10-5-3-2M5 17l-3 2 10 5 10-5-3-2" /></>,
  heart: <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />,
  react: <><circle cx="12" cy="12" r="1.5" /><ellipse cx="12" cy="12" rx="11" ry="4.3" /><ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(-60 12 12)" /></>,
  nextjs: <><circle cx="12" cy="12" r="10" /><path d="M8 16V8l10 12m-3-6V8" /></>,
  typescript: <><rect x="2" y="2" width="20" height="20" rx="2" /><path d="M5 9h8m-4 0v8m5-1c2 2 5 1 5-1 0-2-5-1-5-4s3-3 5-2" /></>,
  node: <><path d="m12 1 9 5v12l-9 5-9-5V6l9-5Z" /><path d="M10 8v7c0 2-2 2-3 1m10-7c-2-2-5-1-5 1 0 2 5 1 5 4 0 2-4 3-5 1" /></>,
  mongo: <><path d="M12 1C6 7 4 15 12 21c8-6 6-14 0-20Z" fill="currentColor" stroke="none" /><path d="M12 14v9" strokeWidth="1" /></>,
  git: <><rect x="4" y="4" width="16" height="16" rx="1" transform="rotate(45 12 12)" /><path d="m7 6 8 8m-4-4v7" /><circle cx="15.5" cy="14.5" r="1" /><circle cx="11" cy="17" r="1" /></>,
  github: <path fill="currentColor" stroke="none" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.8-1.33-3.8-1.33-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.72 2.64 1.22 3.28.93.1-.73.39-1.23.71-1.51-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.1-2.98 0 0 .95-.3 3.1 1.15a10.7 10.7 0 0 1 5.64 0c2.15-1.45 3.09-1.15 3.09-1.15.61 1.55.23 2.7.11 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />,
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof iconPaths
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>
}


export function Tags({ project, limit }: { project: Project; limit?: number }) {
  return <ul className="tags flex flex-wrap gap-1">{project.technologies.slice(0, limit).map((tech) => <li key={tech}>{tech}</li>)}</ul>
}

function TechnologyRow({ technologies }: { technologies: string[] }) {
  const copy = useCopy()
  const row = useRef<HTMLDivElement>(null)
  const measurement = useRef<HTMLUListElement>(null)
  const [visibleCount, setVisibleCount] = useState(0)
  const total = technologies.length
  const hidden = technologies.slice(visibleCount)

  useLayoutEffect(() => {
    const container = row.current
    const sizingList = measurement.current
    if (!container || !sizingList) return

    const measure = () => {
      const available = container.getBoundingClientRect().width
      const gap = Number.parseFloat(getComputedStyle(sizingList).columnGap)
      const widths = Array.from(sizingList.children, (item) => item.getBoundingClientRect().width)
      let tagWidth = 0
      let fits = 0

      // The sizing list contains the tags first, then badges from +1 to +total.
      for (let count = 0; count <= total; count++) {
        const remaining = total - count
        const badgeWidth = remaining ? widths[total + remaining - 1] + (count ? gap : 0) : 0
        if (tagWidth + badgeWidth <= available) fits = count
        if (remaining) tagWidth += widths[count] + (count ? gap : 0)
      }

      setVisibleCount(fits)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    observer.observe(sizingList)
    return () => observer.disconnect()
  }, [technologies, total])

  return <div className="technology-row" ref={row}>
    <ul className="tags flex gap-1">
      {technologies.slice(0, visibleCount).map((tech) => <li key={tech}>{tech}</li>)}
      {hidden.length > 0 && <li title={hidden.join(', ')}>
        <span aria-hidden="true">+{hidden.length}</span>
        <span className="visually-hidden">{format(copy.moreTechnologies, { count: String(hidden.length) })}: {hidden.join(', ')}</span>
      </li>}
    </ul>
    <ul className="tags technology-row-measurement flex gap-1" ref={measurement} aria-hidden="true">
      {technologies.map((tech) => <li key={tech}>{tech}</li>)}
      {technologies.map((tech, index) => <li key={`count-${tech}`}>+{index + 1}</li>)}
    </ul>
  </div>
}

// The image is the real link. Clicks elsewhere on the card are forwarded to it, so they get the same transition.
function openFromCard(event: MouseEvent<HTMLElement>) {
  if (event.defaultPrevented || !(event.target instanceof Element) || event.target.closest('a, button') || getSelection()?.toString()) return
  const link = event.currentTarget.querySelector<HTMLAnchorElement>('a.card-image')
  if (!link) return
  if (event.metaKey || event.ctrlKey) window.open(link.href, '_blank', 'noopener')
  else link.click()
}

export function ProjectCard({ project, compactTags = false, featured = false, style }: { project: Project; compactTags?: boolean; featured?: boolean; style?: CSSProperties }) {
  const copy = useCopy()
  const imageClass = project.slug === 'soundoshi' ? 'card-image card-image-wide relative' : 'card-image relative'
  return <article className={featured ? 'project-card project-card-featured' : 'project-card'} style={style} onClick={openFromCard}>
    <Link className={imageClass} href={projectPath(project.slug)} onClick={(event) => openProject(event, projectPath(project.slug), navigateTo)} aria-label={format(copy.viewProject, { title: project.title })}>
      <img src={project.image} alt={format(copy.previewAlt, { title: project.title })} loading="lazy" width={project.imageWidth} height={project.imageHeight} />
      <span className="round-button grid place-items-center"><Icon name="up" size={16} /></span>
    </Link>
    <h3>{project.title}</h3>
    <p className={project.excerpt ? 'project-excerpt' : undefined}>{project.excerpt ?? project.description}</p>
    {compactTags ? <TechnologyRow technologies={project.technologies} /> : <Tags project={project} />}
  </article>
}
