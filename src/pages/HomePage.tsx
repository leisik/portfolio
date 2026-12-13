import type { Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from '../components/language-context'
import { profile } from '../data/profile'
import { ContactSection } from '../components/ContactSection'
import { SkillsSection } from '../components/SkillsSection'
import { Icon, ProjectCard, type IconName } from '../components/portfolio-ui'
import { ProjectGallery } from '../components/ProjectGallery'
import { Link } from '../components/navigation'

const capabilityIcons = ['laptop', 'layers', 'heart'] as const satisfies readonly IconName[]

export function SocialLinks() {
  return <div className="social-links inline-flex items-center gap-4">
    {profile.github && <a href={profile.github} aria-label="GitHub"><Icon name="github" /></a>}
    {profile.linkedin && <a href={profile.linkedin} aria-label="LinkedIn"><Icon name="linkedin" /></a>}
  </div>
}

export default function HomePage({ featured }: { featured: Project[] }) {
  const copy = useCopy()
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <div className="frame hero-inner relative grid">
        <div className="hero-copy relative">
          <p className="eyebrow">{copy.role}</p>
          <h1 id="hero-title">{copy.heroFirst}<br /> {copy.heroSecond}<br /> {copy.heroThird} <em>{copy.heroAccent}</em></h1>
          <p className="intro">{format(copy.intro, { name: profile.name })}</p>
          <div className="actions flex flex-wrap gap-3">
            <Link className="button button-dark inline-flex items-center gap-2" href="/#work">{copy.viewWork} <Icon name="arrow" size={15} /></Link>
            <Link className="button button-outline inline-flex items-center" href="/#contact">{copy.contactMe}</Link>
          </div>
          <div className="social"><SocialLinks /></div>
        </div>
        <ProjectGallery featured={featured} />
      </div>
    </section>

    <section className="frame about section-rule grid items-center" id="about">
      <img className="workspace-photo" src={profile.workspace} alt={copy.workspaceAlt} width={768} height={1024} loading="lazy" />
      <div><p className="eyebrow">{copy.aboutLabel}</p><h2>{copy.aboutTitle}</h2><p>{copy.bio}</p></div>
      <ul className="values grid">{copy.capabilities.map(([label, detail], index) => <li key={label} className="flex items-start gap-4"><Icon name={capabilityIcons[index]} size={25} /><div><strong>{label}</strong><p>{detail}</p></div></li>)}</ul>
    </section>

    <section className="frame work section-rule" id="work">
      <div className="work-heading flex items-end justify-between gap-4">
        <div><p className="eyebrow">{copy.featuredLabel}</p><h2>{copy.selectedProjects}</h2></div>
        <Link className="all-projects inline-flex items-center gap-2" href="/projects">{copy.viewAll} <Icon name="arrow" size={16} /></Link>
      </div>
      <div className="project-grid grid">{featured.map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
    </section>

    <SkillsSection />

    <ContactSection />
  </>
}
