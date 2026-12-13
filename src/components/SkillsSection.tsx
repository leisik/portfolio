import { useLayoutEffect, useRef, useState } from 'react'
import { technologiesByGroup, technologyName, type TechnologyGroup } from '../data/technologies'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'
import { LoopRow } from './LoopRow'
import { TechnologyLogo } from './TechnologyLogo'
import { TitleText } from './TitleText'

type Category = TechnologyGroup | 'all'

const capabilityIcons = ['code', 'monitor', 'server', 'database', 'cloud', 'rocket'] as const

export function SkillsSection() {
  const copy = useCopy()
  const localizedNames: Record<string, string> = copy.technologyNames
  const [category, setCategory] = useState<Category>('all')
  const [visibleCategory, setVisibleCategory] = useState<Category>('all')
  const row = useRef<HTMLDivElement>(null)
  const outgoing = useRef<Animation | null>(null)
  const previousCategory = useRef(visibleCategory)

  useLayoutEffect(() => {
    if (previousCategory.current === visibleCategory) return
    previousCategory.current = visibleCategory
    outgoing.current?.cancel()
    outgoing.current = null
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const animation = row.current?.animate(
      [{ opacity: 0, translate: '8px 0' }, { opacity: 1, translate: '0 0' }],
      { duration: 210, easing: 'cubic-bezier(.2,.7,.25,1)' },
    )
    return () => animation?.cancel()
  }, [visibleCategory])

  useLayoutEffect(() => () => outgoing.current?.cancel(), [])

  function selectCategory(next: Category) {
    if (next === category) return
    setCategory(next)
    outgoing.current?.cancel()
    outgoing.current = null

    if (next === visibleCategory) return
    const element = row.current
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisibleCategory(next)
      return
    }

    const animation = element.animate(
      [{ opacity: getComputedStyle(element).opacity }, { opacity: 0, translate: '-5px 0' }],
      { duration: 110, easing: 'ease-in', fill: 'forwards' },
    )
    outgoing.current = animation
    animation.onfinish = () => {
      if (outgoing.current === animation) setVisibleCategory(next)
    }
  }
  const visibleTechnologies = technologiesByGroup
    .filter(({ id }) => visibleCategory === 'all' || id === visibleCategory)
    .flatMap(({ names }) => names)

  return <section className="frame skills section-rule" id="skills" aria-labelledby="skills-heading">
    <h2 className="section-heading" id="skills-heading"><TitleText>{copy.skillsLabel}</TitleText></h2>
    <LoopRow label={copy.skillsLabel} variant="skills" items={[
      ...copy.coreSkills.map((name, index) => ({
        node: <div className="skill-loop-card">
          <Icon name={capabilityIcons[index]} size={28} />
          <span>{name}</span>
        </div>,
      })),
      ...copy.professionalSkills.map((name) => ({
        node: <div className="skill-loop-card">{name}</div>,
      })),
    ]} />

    <h2 className="section-heading" id="technologies-heading"><TitleText>{copy.technologyHeading}</TitleText></h2>
    <div className="technology-filters" role="group" aria-label={copy.loop.filter}>
      <button type="button" aria-pressed={category === 'all'} onClick={() => selectCategory('all')}>{copy.loop.all}</button>
      {technologiesByGroup.map(({ id }) => <button key={id} type="button" aria-pressed={category === id}
        onClick={() => selectCategory(id)}>{copy.technologyGroups[id]}</button>)}
    </div>
    <div className="technology-category-row" ref={row}>
      <LoopRow key={visibleCategory} label={copy.technologyHeading} variant="technology"
        items={visibleTechnologies.map((name) => ({
          node: <div className="technology-loop-card">
            <TechnologyLogo name={name} /><span>{localizedNames[name] ?? technologyName(name)}</span>
          </div>,
        }))}
      />
    </div>
  </section>
}
