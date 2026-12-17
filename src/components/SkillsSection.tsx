import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { projectPath, type Project } from '../data/projects'
import { hiddenFromSkills, technologiesByGroup, technologiesUsedBy, technologyName, type TechnologyGroup } from '../data/technologies'
import { format } from '../data/language'
import { useCopy } from './language-context'
import { Link } from './navigation'
import { Icon, type IconName } from './portfolio-ui'
import { TechnologyLogo } from './TechnologyLogo'

const easing = 'cubic-bezier(.2, .7, .3, 1)'
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

type Copy = ReturnType<typeof useCopy>
type AreaId = keyof Copy['skillsSection']['areas']

// Every skill and every technology group belongs to exactly one area. `featured` is hand-picked, in order,
// and shown before the rest of the area's technologies, which follow in the order of their group. `last` ones
// go to the very end.
const definitions: { id: AreaId; icon: IconName; groups: TechnologyGroup[]; skills: (keyof Copy['skillNames'])[]; featured: string[]; last?: string[]; visibleTechnologies: number }[] = [
  { id: 'frontend', icon: 'monitor', groups: ['frontend'], skills: ['frontend', 'responsiveDesign', 'performance'], featured: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Material UI', 'Zustand', 'React Query', 'GSAP'], visibleTechnologies: 9 },
  { id: 'backend', icon: 'server', groups: ['backend', 'integrations', 'other'], skills: ['backend', 'apiDesign', 'apiIntegration', 'contentArchitecture'], featured: ['Node.js', 'GraphQL', 'REST API', 'Payload CMS', 'Strapi', 'NextAuth.js'], last: ['Java', 'Bash'], visibleTechnologies: 6 },
  { id: 'data', icon: 'database', groups: ['database'], skills: ['databases'], featured: ['PostgreSQL', 'Supabase', 'MongoDB', 'Firebase'], visibleTechnologies: 6 },
  { id: 'cloud', icon: 'cloud', groups: ['cloud', 'quality'], skills: ['devops', 'codeQuality'], featured: ['Vercel', 'AWS', 'GitHub Actions', 'Playwright', 'Git'], visibleTechnologies: 6 },
  { id: 'work', icon: 'usersRound', groups: ['ai', 'delivery'], skills: ['fullstack', 'applicationArchitecture', 'requirements', 'clientCollaboration', 'teamLeadership', 'projectDelivery'], featured: ['Claude', 'Codex', 'GitHub Copilot', 'CodeRabbit', 'Jira', 'Agile'], visibleTechnologies: 6 },
]

function SkillsArea({ definition, projects }: { definition: (typeof definitions)[number]; projects: Project[] }) {
  const copy = useCopy()
  const { id, icon, groups, skills, featured, last = [], visibleTechnologies } = definition
  const [selected, setSelected] = useState<string>()
  const [expanded, setExpanded] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const heightBefore = useRef<number>(undefined)
  const transition = useRef<'open' | 'close'>(undefined)
  const holding = useRef<Animation[]>([])
  const localizedNames: Record<string, string> = copy.technologyNames
  const label = (technology: string) => localizedNames[technology] ?? technologyName(technology)

  const projectsByTechnology = useMemo(() => {
    const byTechnology = new Map<string, Project[]>()
    for (const project of projects) {
      for (const technology of technologiesUsedBy(project.technologies)) {
        byTechnology.set(technology, [...(byTechnology.get(technology) ?? []), project])
      }
    }
    return byTechnology
  }, [projects])
  const pool = technologiesByGroup
    .filter((group) => groups.includes(group.id))
    .flatMap((group) => group.names)
    .filter((technology) => !hiddenFromSkills.has(technology))
  const rest = pool.filter((technology) => !featured.includes(technology) && !last.includes(technology))
  const technologies = [...featured.filter((technology) => pool.includes(technology)), ...rest, ...last.filter((technology) => pool.includes(technology))]
  const visible = expanded ? technologies : technologies.slice(0, visibleTechnologies)

  // Runs once the list has re-rendered. Release the animations that held the collapsed state, so there is no
  // frame where the old chips are back, then fade the toggle in at its new spot and grow the list if it opened.
  useLayoutEffect(() => {
    const element = list.current
    const kind = transition.current
    transition.current = undefined
    holding.current.forEach((animation) => animation.cancel())
    holding.current = []
    if (!element || !kind) return
    element.querySelector('.skills-chip-more')?.parentElement?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 220, delay: kind === 'open' ? 160 : 60, easing, fill: 'backwards' },
    )
    if (kind !== 'open') return
    animateHeight(element, heightBefore.current ?? element.offsetHeight, element.offsetHeight)
    element.querySelectorAll('[data-extra]').forEach((chip, index) => {
      chip.animate(
        [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
        { duration: 320, delay: Math.min(index * 22, 220), easing, fill: 'backwards' },
      )
    })
  }, [expanded])

  function toggleExpanded() {
    const element = list.current
    if (!element || reducedMotion()) return setExpanded(!expanded)
    if (holding.current.length) return
    const from = element.offsetHeight
    if (!expanded) {
      heightBefore.current = from
      transition.current = 'open'
      return setExpanded(true)
    }
    // Measure the collapsed height, then fade the extra chips out while the list shrinks around them.
    const extras = Array.from(element.querySelectorAll<HTMLElement>('[data-extra]'))
    extras.forEach((chip) => { chip.style.display = 'none' })
    const to = element.offsetHeight
    extras.forEach((chip) => { chip.style.display = '' })
    const toggle = element.querySelector<HTMLElement>('.skills-chip-more')?.parentElement
    const fadeOut = (chip: HTMLElement, translate: string) => chip.animate(
      [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate }],
      { duration: 180, easing, fill: 'forwards' },
    )
    // Everything stays at its end state until React has removed the extra chips.
    const shrink = animateHeight(element, from, to, true)
    holding.current = [shrink, ...extras.map((chip) => fadeOut(chip, '0 6px')), ...(toggle ? [fadeOut(toggle, '0 0')] : [])]
    transition.current = 'close'
    shrink.finished.then(() => setExpanded(false), () => {})
  }
  const usedIn = selected ? projectsByTechnology.get(selected) ?? [] : []

  return <li className={`skills-area skills-area-${id}`}>
    <div className="skills-area-head">
      <span className="skills-area-icon"><Icon name={icon} size={22} /></span>
      <h3>{copy.skillsSection.areas[id]}</h3>
    </div>
    <p className="skills-area-skills">{skills.map((skill) => copy.skillNames[skill]).join(' · ')}</p>
    <ul className="skills-chips" ref={list}>
      {visible.map((technology, index) => {
        const count = projectsByTechnology.get(technology)?.length ?? 0
        const content = <><TechnologyLogo name={technology} /><span>{label(technology)}</span></>
        return <li key={technology} data-extra={index >= visibleTechnologies || undefined}>{count
          ? <button
            type="button"
            className="skills-chip"
            aria-pressed={selected === technology}
            aria-label={`${label(technology)}, ${format(copy.skillsSection.projectCount, { count: String(count) })}`}
            onClick={() => setSelected(selected === technology ? undefined : technology)}
          >{content}<Icon name="next" size={12} /></button>
          : <span className="skills-chip">{content}</span>}</li>
      })}
      {technologies.length > visibleTechnologies && <li>
        <button type="button" className="skills-chip skills-chip-more" aria-expanded={expanded} onClick={toggleExpanded}>
          {expanded ? copy.skillsSection.showLess : format(copy.skillsSection.more, { count: String(technologies.length - visibleTechnologies) })}
        </button>
      </li>}
    </ul>
    {selected && <div className="skills-used" role="region" aria-label={`${copy.skillsSection.usedIn}: ${label(selected)}`}>
      <p className="eyebrow">{copy.skillsSection.usedIn} · {label(selected)}</p>
      <ul>{usedIn.map((project) => <li key={project.slug}>
        <Link href={projectPath(project.slug)}><img src={project.image} alt="" loading="lazy" /><span>{project.title}</span></Link>
      </li>)}</ul>
    </div>}
  </li>
}

// With `hold`, the end height stays applied until the animation is cancelled.
function animateHeight(element: HTMLElement, from: number, to: number, hold = false) {
  element.style.overflow = 'clip'
  const animation = element.animate(
    [{ height: `${from}px` }, { height: `${to}px` }],
    { duration: 320, easing, fill: hold ? 'forwards' : 'none' },
  )
  const restore = () => { element.style.overflow = '' }
  if (!hold) animation.addEventListener('finish', restore)
  animation.addEventListener('cancel', restore)
  return animation
}

export function SkillsSection({ projects }: { projects: Project[] }) {
  const copy = useCopy()

  return <section className="frame skills section-rule" id="skills" aria-labelledby="skills-heading">
    <h2 className="section-heading" id="skills-heading" data-home-reveal><span>{copy.skillsSection.heading}</span></h2>
    <p className="skills-hint" data-home-reveal>{copy.skillsSection.hint}</p>
    <ul className="skills-grid" data-home-stagger="rows">
      {definitions.map((definition) => <SkillsArea key={definition.id} definition={definition} projects={projects} />)}
    </ul>
  </section>
}
