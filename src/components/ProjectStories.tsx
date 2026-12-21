import { createPortal } from 'react-dom'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { projectPath, type Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from './language-context'
import { Icon, Tags } from './portfolio-ui'
import { navigateTo } from './route-state'

const SLIDE_MS = 6000

// Instagram-style story viewer: one segment per project in the top bar, auto-advancing
// with a cube transition. Tap/click sides or use arrow keys to move, hold to pause.
export function ProjectStories({ projects, startIndex, onClose }: { projects: Project[]; startIndex: number; onClose: () => void }) {
  const copy = useCopy()
  const [index, setIndex] = useState(startIndex)
  const [leaving, setLeaving] = useState<{ index: number; direction: 1 | -1 } | null>(null)
  const [direction, setDirection] = useState<1 | -1>(1)
  const [paused, setPaused] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const holdTimer = useRef<number>(0)
  const held = useRef(false)

  const go = useCallback((target: number) => {
    if (target === index) return
    if (target < 0 || target >= projects.length) {
      if (target >= projects.length) onClose()
      return
    }
    const dir = target > index ? 1 : -1
    setDirection(dir)
    setLeaving({ index, direction: dir })
    setIndex(target)
  }, [index, projects.length, onClose])

  useEffect(() => {
    if (!leaving) return
    const timer = window.setTimeout(() => setLeaving(null), 650)
    return () => window.clearTimeout(timer)
  }, [leaving])

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    rootRef.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = overflow
      previousFocus?.focus?.()
    }
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
      else if (event.key === 'ArrowRight') go(index + 1)
      else if (event.key === 'ArrowLeft') go(index - 1)
      else if (event.key === ' ') { event.preventDefault(); setPaused((value) => !value) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index, onClose])

  // Pause while the tab is hidden so no story is skipped unseen.
  useEffect(() => {
    const onVisibility = () => { if (document.hidden) setPaused(true) }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  function press(event: PointerEvent) {
    if ((event.target as HTMLElement).closest('button, a')) return
    held.current = false
    holdTimer.current = window.setTimeout(() => { held.current = true; setPaused(true) }, 220)
  }
  function release(event: PointerEvent) {
    window.clearTimeout(holdTimer.current)
    if ((event.target as HTMLElement).closest('button, a')) return
    if (held.current) { held.current = false; setPaused(false); return }
    const { left, width } = event.currentTarget.getBoundingClientRect()
    go(event.clientX - left < width * 0.33 ? index - 1 : index + 1)
  }

  function openProject() {
    const slug = projects[index].slug
    onClose()
    navigateTo(projectPath(slug))
  }

  const slides = [leaving && { i: leaving.index, role: 'out' as const }, { i: index, role: 'in' as const }].filter(Boolean) as { i: number; role: 'in' | 'out' }[]

  return createPortal(<div ref={rootRef} className="stories" role="dialog" aria-modal="true" aria-label={copy.projectStories} tabIndex={-1} data-paused={paused || undefined}>
    <div className="stories-phone" onPointerDown={press} onPointerUp={release} onPointerCancel={() => { window.clearTimeout(holdTimer.current); setPaused(false) }}>
      <div className="stories-bars" style={{ '--count': projects.length } as CSSProperties}>
        {projects.map((project, i) => <span key={project.id} className="stories-bar" data-state={i < index ? 'done' : i === index ? 'active' : 'todo'}>
          {i === index && <i key={`${index}-${startIndex}`} style={{ animationDuration: `${SLIDE_MS}ms` }} onAnimationEnd={() => go(index + 1)} />}
        </span>)}
      </div>
      <div className="stories-head">
        <span className="stories-count">{index + 1} / {projects.length}</span>
        <button type="button" className="stories-icon" aria-label={paused ? copy.playStories : copy.pauseStories} onClick={() => setPaused((value) => !value)}><Icon name={paused ? 'next' : 'pause'} size={18} /></button>
        <button type="button" className="stories-icon" aria-label={copy.closeStories} onClick={onClose}><Icon name="close" size={20} /></button>
      </div>
      <div className="stories-stage" data-direction={direction}>
        {slides.map(({ i, role }) => {
          const project = projects[i]
          return <section key={`${project.id}-${role}`} className="stories-slide" data-role={role} aria-hidden={role === 'out' || undefined} aria-live={role === 'in' ? 'polite' : undefined}>
            {project.mobileImage
              ? <img className="stories-image" src={project.mobileImage} alt="" />
              : <>
                <img className="stories-backdrop" src={project.image} alt="" />
                <img className="stories-image stories-image-wide" src={project.image} alt="" />
              </>}
            <div className="stories-shade" />
            <div className="stories-copy">
              <p className="eyebrow">{project.createdAt.end.slice(0, 4)}{project.projectType ? ` · ${copy.projectTypes[project.projectType]}` : ''}</p>
              <h2>{role === 'in'
                ? <button type="button" className="stories-title-link" aria-label={format(copy.viewProject, { title: project.title })} onClick={openProject}><span>{project.title}</span><Icon name="up" size={18} /></button>
                : project.title}</h2>
              <p>{project.excerpt ?? project.description}</p>
              <Tags project={project} limit={4} />
            </div>
          </section>
        })}
      </div>
      <button type="button" className="stories-nav stories-nav-prev" aria-label={copy.previousProject} disabled={index === 0} onClick={() => go(index - 1)}><Icon name="previous" size={22} /></button>
      <button type="button" className="stories-nav stories-nav-next" aria-label={copy.nextProject} onClick={() => go(index + 1)}><Icon name="next" size={22} /></button>
    </div>
  </div>, document.body)
}
