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
          <p className="eyebrow" data-home-reveal="hero"><TitleText hover reveal={false}>{copy.role.toUpperCase()}</TitleText></p>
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

    <SkillsSection />

    <ContactSection />
  </div>
}

function HomeProjects({ projects }: { projects: Project[] }) {
  const copy = useCopy()
  const mobile = useSyncExternalStore(subscribeToProjectLayout, projectLayoutIsMobile)
  const [olderProjectsExpanded, setOlderProjectsExpanded] = useState(false)
  const olderProjectsPanel = useRef<HTMLDivElement>(null)
  const focusFirstProject = useRef(false)

  useLayoutEffect(() => {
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
    const throughCalo = projects.findIndex((project) => project.slug === 'calo') + 1
    const initialCount = throughCalo || projects.length
    return {
      recentCards: projects.slice(0, initialCount).map((project, index) => <ProjectCard key={project.slug} project={project} compactTags featured={index === 0} />),
      olderCards: projects.slice(initialCount).map((project, index) => <ProjectCard
        key={project.slug}
        project={project}
        compactTags
        style={{ '--project-stagger': `${Math.min(index * 48, 240)}ms` } as CSSProperties}
      />),
    }
  }, [projects])

  return <section className="frame work section-rule" id="work">
    <p className="eyebrow" data-home-reveal="work-heading">{copy.featuredLabel}</p>
    <h2 data-home-reveal="work-heading">{copy.selectedProjects}</h2>
    <div className="project-grid grid" data-home-stagger="rows">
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
  </section>
}
