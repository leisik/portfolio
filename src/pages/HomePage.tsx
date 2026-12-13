import type { Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { profile } from '../data/profile'
import { ContactSection } from '../components/ContactSection'
import { SkillsSection } from '../components/SkillsSection'
import { Icon, ProjectCard } from '../components/portfolio-ui'
import { Link } from '../components/navigation'
import { TitleText } from '../components/TitleText'
import portrait from '../assets/hero-portrait.jpg'

export default function HomePage({ projects }: { projects: Project[] }) {
  const copy = useCopy()
  return <>
    <section className="hero" id="about" aria-labelledby="hero-title" data-back-to-top-after>
      <div className="frame hero-inner grid">
        <div className="hero-copy">
          <p className="eyebrow"><TitleText hover reveal={false}>{copy.role.toUpperCase()}</TitleText></p>
          <h1 id="hero-title">
            <TitleText hover>{copy.heroFirst}</TitleText><br />{' '}
            <TitleText hover>{copy.heroSecond}</TitleText><br />{' '}
            <TitleText hover>{copy.heroThird}</TitleText>{' '}
            <em><TitleText hover>{copy.heroAccent}</TitleText></em>
          </h1>
          <p className="intro">{format(copy.intro, { name: profile.name })}</p>
          <div className="actions flex flex-wrap gap-3">
            <Link className="button button-dark inline-flex items-center gap-2" href="/#work">{copy.viewWork} <Icon name="arrow" size={15} /></Link>
            <Link className="button button-outline inline-flex items-center" href="/#contact">{copy.contactMe}</Link>
          </div>
        </div>
        <div className="hero-portrait">
          <img src={portrait} alt={format(copy.portraitAlt, { name: profile.name })} width={1000} height={1000} fetchPriority="high" />
        </div>
      </div>
    </section>

    <section className="frame work section-rule" id="work">
      <p className="eyebrow">{copy.featuredLabel}</p>
      <h2><TitleText>{copy.selectedProjects}</TitleText></h2>
      <div className="project-grid grid">{projects.map((project) => <ProjectCard key={project.slug} project={project} compactTags />)}</div>
    </section>

    <SkillsSection />

    <ContactSection />
  </>
}
