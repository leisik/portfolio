import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { projectPath, type Project } from '../data/projects'
import { hiddenFromSkills, technologiesByGroup, technologiesUsedBy, technologyName, type TechnologyGroup } from '../data/technologies'
import { format } from '../data/language'
import { useCopy } from './language-context'
import { Link } from './navigation'
import { Icon, type IconName } from './portfolio-ui'
import { TechnologyLogo } from './TechnologyLogo'

const maxRows = 2
const chipGap = 7
const easing = 'cubic-bezier(.2, .7, .3, 1)'
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

type Copy = ReturnType<typeof useCopy>
type AreaId = keyof Copy['skillsSection']['areas']

// Every skill and every technology group belongs to exactly one area. `featured` is hand-picked, in order,
// and shown before the rest of the area's technologies, which follow in the order of their group. `last` ones
// go to the very end. Every technology is shown, none is tucked away.
const definitions: { id: AreaId; icon: IconName; groups: TechnologyGroup[]; skills: (keyof Copy['skillNames'])[]; featured: string[]; last?: string[] }[] = [
  { id: 'frontend', icon: 'monitor', groups: ['frontend', 'domain'], skills: ['frontend', 'responsiveDesign', 'performance'], featured: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Motion', 'Material UI', 'Zustand', 'React Query', 'GSAP'] },
  { id: 'backend', icon: 'server', groups: ['backend', 'other'], skills: ['backend', 'apiDesign', 'contentArchitecture'], featured: ['Node.js', 'GraphQL', 'REST API', 'Payload CMS', 'Strapi', 'NextAuth.js'], last: ['Java', 'Bash'] },
  { id: 'data', icon: 'database', groups: ['database'], skills: ['databases'], featured: ['PostgreSQL', 'Supabase', 'MongoDB', 'Firebase'] },
  { id: 'cloud', icon: 'cloud', groups: ['cloud', 'quality'], skills: ['devops', 'codeQuality'], featured: ['Vercel', 'AWS', 'GitHub Actions', 'Playwright', 'Git'] },
  { id: 'integrations', icon: 'plug', groups: ['integrations'], skills: ['apiIntegration'], featured: ['Salesforce', 'Plaid', 'Twilio', 'DocuSign', 'Mapbox', 'Airtable'] },
  { id: 'work', icon: 'usersRound', groups: ['ai', 'delivery'], skills: ['fullstack', 'applicationArchitecture', 'requirements', 'clientCollaboration', 'teamLeadership', 'projectDelivery'], featured: ['Claude', 'Codex', 'GitHub Copilot', 'CodeRabbit', 'Jira', 'Agile'] },
]

// Kept outside the component so that coming back from a project finds each tile as it was left. Otherwise the
// page is shorter than before and the same scroll position shows something else.
const tileMemory = new Map<string, { selected?: string; expanded: boolean }>()

function SkillsArea({ definition, projects }: { definition: (typeof definitions)[number]; projects: Project[] }) {
  const copy = useCopy()
  const { id, icon, groups, skills, featured, last = [] } = definition
  const [selected, setSelected] = useState(() => tileMemory.get(id)?.selected)
  const [expanded, setExpanded] = useState(() => tileMemory.get(id)?.expanded ?? false)
  // How many chips fit in `maxRows` rows next to the toggle, for these chip names. Missing while it is measured.
  const [measurement, setMeasurement] = useState<{ names: string; limit: number } | null>(null)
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

  const usedIn = selected ? projectsByTechnology.get(selected) ?? [] : []
  const names = technologies.map(label).join('|')
  const limit = measurement?.names === names ? measurement.limit : null
  const hiddenCount = limit === null ? 0 : technologies.length - limit
  const visible = limit === null || expanded ? technologies : technologies.slice(0, limit)

  // Rendering every chip is the only way to know their widths, so measure first and clip afterwards. This runs
  // before the browser paints, so the full list is never shown.
  useLayoutEffect(() => {
    const element = list.current
    if (limit !== null || !element) return
    const items = Array.from(element.children) as HTMLElement[]
    const toggle = items.pop()
    const widths = items.map((item) => item.getBoundingClientRect().width)
    const width = element.clientWidth
    let fit = widths.length
    if (rowsNeeded(widths, width) > maxRows) {
      const toggleWidth = toggle?.getBoundingClientRect().width ?? 0
      fit = widths.length - 1
      while (fit > 0 && rowsNeeded([...widths.slice(0, fit), toggleWidth], width) > maxRows) fit--
    }
    setMeasurement({ names, limit: fit })
  }, [limit, names])

  useEffect(() => { tileMemory.set(id, { selected, expanded }) }, [id, selected, expanded])

  // Measure again when the tile changes width, or when the web font arrives and changes the chip widths.
  useEffect(() => {
    const element = list.current
    if (!element) return
    let lastWidth = element.clientWidth
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === lastWidth) return
      lastWidth = element.clientWidth
      setMeasurement(null)
    })
    observer.observe(element)
    document.fonts.ready.then(() => setMeasurement(null))
    return () => observer.disconnect()
  }, [])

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

  function collapse() {
    setExpanded(false)
    // A project row for a chip that just went away would point at nothing.
    if (selected && technologies.indexOf(selected) >= (limit ?? technologies.length)) setSelected(undefined)
  }

  function toggleExpanded() {
    const element = list.current
    if (!element || limit === null) return
    if (reducedMotion()) return expanded ? collapse() : setExpanded(true)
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
    shrink.finished.then(collapse, () => {})
  }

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
        return <li key={technology} data-extra={limit !== null && index >= limit || undefined}>{count
          ? <button
            type="button"
            className="skills-chip"
            aria-pressed={selected === technology}
            aria-label={`${label(technology)}, ${format(copy.skillsSection.projectCount, { count: String(count) })}`}
            onClick={() => setSelected(selected === technology ? undefined : technology)}
          >{content}<Icon name="next" size={12} /></button>
          : <span className="skills-chip">{content}</span>}</li>
      })}
      {(limit === null || hiddenCount > 0) && <li>
        <button type="button" className="skills-chip skills-chip-more" aria-expanded={expanded} onClick={toggleExpanded}>
          {limit === null
            ? format(copy.skillsSection.more, { count: String(technologies.length) })
            : expanded ? copy.skillsSection.showLess : format(copy.skillsSection.more, { count: String(hiddenCount) })}
        </button>
      </li>}
    </ul>
    {selected && <div className="skills-used" role="region" aria-label={`${copy.skillsSection.usedIn}: ${label(selected)}`}>
      <p className="eyebrow">{copy.skillsSection.usedIn} · {label(selected)}</p>
      <ul>{usedIn.map((project) => <li key={project.slug}>
        <Link href={projectPath(project.slug)}><img src={project.image} alt="" loading="lazy" /><span title={project.title}>{project.title}</span></Link>
      </li>)}</ul>
    </div>}
  </li>
}

// How many rows chips of these widths take when they wrap inside `width`, like the flex-wrap list does.
function rowsNeeded(widths: number[], width: number) {
  let rows = 1
  let used = 0
  for (const chip of widths) {
    if (used > 0 && used + chipGap + chip > width) {
      rows++
      used = chip
    } else {
      used = used > 0 ? used + chipGap + chip : chip
    }
  }
  return rows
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
