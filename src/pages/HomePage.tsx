import { Fragment, useRef, useState } from 'react'
import { projectsPath, type Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { profile } from '../data/profile'
import { ContactSection } from '../components/ContactSection'
import { SkillsSection } from '../components/SkillsSection'
import { Icon, ProjectCard } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { ProjectStories } from '../components/ProjectStories'
import { TitleText } from '../components/TitleText'
import { useHomeReveals } from './useHomeReveals'
import portrait from '../assets/hero-portrait.jpg'

// The work shown on the homepage, in the archive's order. Everything else is listed on the projects page.
const featuredSlugs = new Set(['sbg-funding', 'codeway', 'adchitects', 'next-stop-earth', 'soundoshi'])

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
  const [storiesOpen, setStoriesOpen] = useState(false)
  const featured = projects.filter((project) => featuredSlugs.has(project.slug))

  return <section className="frame work section-rule" id="work">
    <div className="work-heading">
      <div>
        <p className="eyebrow" data-home-reveal="work-heading">{copy.featuredLabel}</p>
        <h2 data-home-reveal="work-heading">{copy.selectedProjects}</h2>
      </div>
      <button className="button button-outline inline-flex items-center gap-2" type="button" data-home-reveal="work-heading" onClick={() => setStoriesOpen(true)}>{copy.watchStories}<Icon name="play" size={14} /></button>
    </div>
    <div className="project-grid grid" data-home-stagger="rows">
      {featured.map((project, index) => <ProjectCard key={project.slug} project={project} compactTags featured={index === 0} />)}
    </div>
    <Link className="button button-outline work-all inline-flex items-center gap-2" href={projectsPath}>{copy.allProjects}<Icon name="arrow" size={15} /></Link>
    {storiesOpen && <ProjectStories projects={projects} startIndex={0} onClose={() => setStoriesOpen(false)} />}
  </section>
}
