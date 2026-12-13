import { useId, useState, type ReactNode } from 'react'
import { format } from '../data/language'
import { technologiesByGroup, technologyName, type TechnologyGroup } from '../data/technologies'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'
import { TechnologyLogo } from './TechnologyLogo'
import { TitleText } from './TitleText'

const featuredTechnologies = [
  'React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js',
  'GraphQL', 'PostgreSQL', 'Payload CMS', 'Vercel', 'Playwright',
] as const
const featuredNames = new Set<string>(featuredTechnologies)
const directoryGroups = technologiesByGroup.map(({ id, names }) => ({
  id,
  names: id === 'database' ? names : names.filter((name) => !featuredNames.has(name)),
})).filter(({ names }) => names.length > 0)
const additionalCount = directoryGroups.flatMap(({ names }) => names)
  .filter((name) => !featuredNames.has(name)).length

export function TechnologiesSection() {
  const copy = useCopy()
  const localizedNames: Record<string, string> = copy.technologyNames
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<TechnologyGroup | null>(null)

  return <section className="technologies" aria-labelledby="technologies-heading">
    <h2 className="section-heading" id="technologies-heading"><TitleText>{copy.technologyHeading}</TitleText></h2>
    <ul className="featured-technologies" aria-label={copy.technologyShowcase.featured}>
      {featuredTechnologies.map((name) => <li className="featured-technology" key={name}>
        <span className="featured-technology-logo"><TechnologyLogo name={name} /></span>
        <span className="featured-technology-name">{name}</span>
        <span className="featured-technology-use">{copy.technologyShowcase.uses[name]}</span>
      </li>)}
    </ul>

    <TechnologyDisclosure
      className="technology-directory"
      title={copy.technologyShowcase.explore}
      count={format(copy.technologyShowcase.more, { count: String(additionalCount) })}
      open={directoryOpen}
      onToggle={() => setDirectoryOpen((current) => !current)}
    >
      <div className="technology-directory-groups">
        {directoryGroups.map(({ id, names }) => <TechnologyDisclosure
          className="technology-directory-group"
          key={id}
          title={copy.technologyGroups[id]}
          count={names.length}
          open={openGroup === id}
          onToggle={() => setOpenGroup((current) => current === id ? null : id)}
        >
          <ul className="technology-directory-items">
            {names.map((name) => <li key={name}>
              <TechnologyLogo name={name} />
              <span>{localizedNames[name] ?? technologyName(name)}</span>
            </li>)}
          </ul>
        </TechnologyDisclosure>)}
      </div>
    </TechnologyDisclosure>
  </section>
}

function TechnologyDisclosure({ className, title, count, open, onToggle, children }: {
  className: string
  title: string
  count: string | number
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  const panelId = useId()

  return <div className={className}>
    <button className="technology-directory-trigger" type="button" aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
      <span>{title}</span>
      <span className="technology-directory-count">{count}</span>
      <Icon name="next" size={16} />
    </button>
    <div className="technology-disclosure-panel" id={panelId} inert={!open}>
      <div className="technology-disclosure-content">{children}</div>
    </div>
  </div>
}
