import { useId, useState, useSyncExternalStore } from 'react'
import { format } from '../data/language'
import { technologiesByGroup, technologyName } from '../data/technologies'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'
import { TechnologyLogo } from './TechnologyLogo'

const featuredTechnologies = [
  'React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js',
  'GraphQL', 'PostgreSQL', 'Payload CMS', 'Vercel', 'Playwright',
] as const
const technologyCount = technologiesByGroup.reduce((count, { names }) => count + names.length, 0)
const directoryMobileLayout = '(max-width: 640px)'
// CSS columns fill top to bottom. Alternate the groups so the desktop order reads across.
const desktopGroups = [
  ...technologiesByGroup.filter((_, index) => index % 2 === 0),
  ...technologiesByGroup.filter((_, index) => index % 2 === 1),
]

function subscribeToDirectoryLayout(onChange: () => void) {
  const query = matchMedia(directoryMobileLayout)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function directoryLayoutIsMobile() {
  return matchMedia(directoryMobileLayout).matches
}

export function TechnologiesSection() {
  const copy = useCopy()
  const localizedNames: Record<string, string> = copy.technologyNames
  const [directoryOpen, setDirectoryOpen] = useState(false)
  const directoryId = useId()
  const mobile = useSyncExternalStore(subscribeToDirectoryLayout, directoryLayoutIsMobile)
  const directoryGroups = mobile ? technologiesByGroup : desktopGroups

  return <section className="technologies" aria-labelledby="technologies-heading">
    <h2 className="section-heading" id="technologies-heading" data-home-reveal><span>{copy.technologyHeading}</span></h2>
    <ul className="featured-technologies" aria-label={copy.technologyShowcase.featured} data-home-stagger="rows">
      {featuredTechnologies.map((name) => <li className="featured-technology" key={name}>
        <span className="featured-technology-logo"><TechnologyLogo name={name} /></span>
        <span className="featured-technology-name">{name}</span>
        <span className="featured-technology-use">{copy.technologyShowcase.uses[name]}</span>
      </li>)}
    </ul>

    <div className="technology-directory">
      <button
        className="technology-directory-trigger"
        type="button"
        aria-expanded={directoryOpen}
        aria-controls={directoryId}
        onClick={() => setDirectoryOpen((current) => !current)}
      >
        <span>{directoryOpen ? copy.technologyShowcase.hideStack : copy.technologyShowcase.showStack}</span>
        <span className="technology-directory-count">
          {format(copy.technologyShowcase.count, { count: String(technologyCount) })}
        </span>
        <Icon name="next" size={16} />
      </button>
      <div className="technology-disclosure-panel" id={directoryId} inert={!directoryOpen}>
        <div className="technology-disclosure-content">
          <div className="technology-directory-groups">
            {directoryGroups.map(({ id, names }) => <section
              className="technology-directory-group"
              key={id}
            >
              <h3>{copy.technologyGroups[id]}</h3>
              <ul className="technology-directory-items">
                {names.map((name) => <li key={name}>
                  <TechnologyLogo name={name} />
                  <span>{localizedNames[name] ?? technologyName(name)}</span>
                </li>)}
              </ul>
            </section>)}
          </div>
        </div>
      </div>
    </div>
  </section>
}
