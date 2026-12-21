import { Fragment, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from 'react'
import type { Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { profile } from '../data/profile'
import { ContactSection } from '../components/ContactSection'
import { SkillsSection } from '../components/SkillsSection'
import { Icon, ProjectCard } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { TitleText } from '../components/TitleText'
import { useHomeReveals } from './useHomeReveals'
import portrait from '../assets/hero-portrait.jpg'

const projectMobileLayout = '(max-width: 620px)'
// Projects older than this one are tucked behind a "show more" control, on every screen size.
const oldestVisibleSlug = 'betting-league'
// Kept outside the component so going back from a project finds the list as it was left.
let desktopShowAllProjects = false
let mobileOlderProjectsExpanded = false

function subscribeToProjectLayout(onChange: () => void) {
  const query = matchMedia(projectMobileLayout)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function projectLayoutIsMobile() {
  return matchMedia(projectMobileLayout).matches
}

export default function HomePage({ projects }: { projects: Project[] }) {
  const copy = useCopy()
  const homepage = useRef<HTMLDivElement>(null)
  useHomeReveals(homepage)

  return <div ref={homepage} className="homepage">
    <section className="hero" id="about" aria-labelledby="hero-title" data-back-to-top-after>
      <div className="frame hero-inner grid">
        <div className="hero-copy">
          <p className="eyebrow" data-home-reveal="hero">{copy.role}</p>
          <h1 id="hero-title" data-home-reveal="hero">
            {copy.heroLeadLines.map((line) => <Fragment key={line}>
              <TitleText hover reveal={false}>{line}</TitleText><br />{' '}
            </Fragment>)}
            <TitleText hover reveal={false}>{copy.heroLastLine}</TitleText>{' '}
            <em><TitleText hover reveal={false}>{copy.heroAccent}</TitleText></em>
          </h1>
          <p className="intro" data-home-reveal="hero">{format(copy.intro, { name: profile.name })}</p>
          <div className="actions flex flex-wrap gap-3">
            <Link className="button button-dark inline-flex items-center gap-2" href="/#work" data-home-reveal="hero">{copy.viewWork} <Icon name="arrow" size={15} /></Link>
            <Link className="button button-outline inline-flex items-center" href="/#contact" data-home-reveal="hero">{copy.contactMe}</Link>
          </div>
        </div>
        <div className="hero-portrait" data-home-reveal="hero">
          <img src={portrait} alt={format(copy.portraitAlt, { name: profile.name })} width={1000} height={1000} fetchPriority="high" />
        </div>
      </div>
    </section>

    <HomeProjects projects={projects} />

    <SkillsSection projects={projects} />

    <ContactSection />
  </div>
}

function HomeProjects({ projects }: { projects: Project[] }) {
  const copy = useCopy()
  const mobile = useSyncExternalStore(subscribeToProjectLayout, projectLayoutIsMobile, () => false)
  const [olderProjectsExpanded, setOlderProjectsExpanded] = useState(mobileOlderProjectsExpanded)
  const olderProjectsPanel = useRef<HTMLDivElement>(null)
  const focusFirstProject = useRef(false)
  const [showAll, setShowAll] = useState(desktopShowAllProjects)
  const grid = useRef<HTMLDivElement>(null)
  const focusRevealedProject = useRef(false)
  const animateRevealedProjects = useRef(false)
  const visibleCount = (projects.findIndex((project) => project.slug === oldestVisibleSlug) + 1) || projects.length
  const hiddenProjects = projects.slice(visibleCount)

  useLayoutEffect(() => {
    desktopShowAllProjects = showAll
    if (showAll && focusRevealedProject.current) {
      const links = grid.current?.querySelectorAll<HTMLAnchorElement>('a.card-image')
      links?.[visibleCount]?.focus({ preventScroll: true })
    }
    focusRevealedProject.current = false
    if (showAll && animateRevealedProjects.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const cards = Array.from(grid.current?.querySelectorAll<HTMLElement>('.older-projects-inner > .project-card') ?? [])
      cards.forEach((card, index) => {
        card.dataset.homeRevealed = ''
        card.removeAttribute('data-home-pending')
        card.animate(
          [{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0' }],
          { duration: 420, delay: index * 60, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' },
        )
      })
    }
    animateRevealedProjects.current = false
  }, [showAll, visibleCount])

  function toggleAllProjects(event: MouseEvent<HTMLButtonElement>) {
    const button = event.currentTarget
    focusRevealedProject.current = !showAll && event.detail === 0
    animateRevealedProjects.current = !showAll
    setShowAll(!showAll)
    if (showAll) requestAnimationFrame(() => button.scrollIntoView({ block: 'center', behavior: 'instant' }))
  }

  useLayoutEffect(() => {
    mobileOlderProjectsExpanded = olderProjectsExpanded
    if (olderProjectsExpanded && focusFirstProject.current) {
      olderProjectsPanel.current?.querySelector('a')?.focus({ preventScroll: true })
    }
    focusFirstProject.current = false
  }, [olderProjectsExpanded])

  function toggleOlderProjects(event: MouseEvent<HTMLButtonElement>) {
    const previewTop = olderProjectsPanel.current?.getBoundingClientRect().top ?? 0
    if (olderProjectsExpanded && previewTop < 0) {
      window.scrollBy({
        top: previewTop - window.innerHeight / 4,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    }
    focusFirstProject.current = !olderProjectsExpanded && event.detail === 0
    setOlderProjectsExpanded(!olderProjectsExpanded)
  }

  const { recentCards, olderCards } = useMemo(() => {
    const initialCount = visibleCount
    return {
      recentCards: projects.slice(0, initialCount).map((project, index) => <ProjectCard key={project.slug} project={project} compactTags featured={index === 0} />),
      olderCards: projects.slice(initialCount).map((project, index) => <ProjectCard
        key={project.slug}
        project={project}
        compactTags
        style={{ '--project-stagger': `${Math.min(index * 48, 240)}ms` } as CSSProperties}
      />),
    }
  }, [projects, visibleCount])

  return <section className="frame work section-rule" id="work">
    <p className="eyebrow" data-home-reveal="work-heading">{copy.featuredLabel}</p>
    <h2 data-home-reveal="work-heading">{copy.selectedProjects}</h2>
    <div ref={grid} className="project-grid grid" id="home-projects" data-show-all={showAll || undefined} data-home-stagger="rows">
      {recentCards}
      {olderCards.length > 0 && <div className="project-disclosure" data-expanded={olderProjectsExpanded || undefined} data-home-stagger-contents>
        <div ref={olderProjectsPanel} className="older-projects" id="older-projects" data-mobile-disclosure={mobile || undefined} inert={mobile && !olderProjectsExpanded}>
          <div className="older-projects-inner">{olderCards}</div>
        </div>
        <button
          className="button button-outline project-expand"
          type="button"
          aria-expanded={olderProjectsExpanded}
          aria-controls="older-projects"
          onClick={toggleOlderProjects}
        >
          {olderProjectsExpanded ? copy.showFewerProjects : copy.showMoreProjects}
          <Icon name="next" size={15} />
        </button>
      </div>}
    </div>
    {hiddenProjects.length > 0 && <button
      className="projects-more"
      type="button"
      aria-expanded={showAll}
      aria-controls="home-projects"
      onClick={toggleAllProjects}
    >
      {!showAll && <span className="projects-more-thumbs" aria-hidden="true">
        {hiddenProjects.slice(0, 4).map((project) => <img key={project.slug} src={project.image} alt="" loading="lazy" />)}
      </span>}
      <span>{showAll ? copy.showFewerProjects : copy.showMoreProjects}</span>
      {!showAll && <span className="projects-more-count">+{hiddenProjects.length}</span>}
      <Icon name="next" size={15} />
    </button>}
  </section>
}
