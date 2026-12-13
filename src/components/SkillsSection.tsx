import { useCopy } from './language-context'
import { Icon, type IconName } from './portfolio-ui'
import { LoopRow } from './LoopRow'
import { TechnologiesSection } from './TechnologiesSection'
import { TitleText } from './TitleText'

const skills = [
  ['fullstack', 'code'],
  ['frontend', 'monitor'],
  ['backend', 'server'],
  ['databases', 'database'],
  ['apiIntegration', 'plug'],
  ['devops', 'cloud'],
  ['applicationArchitecture', 'layers'],
  ['performance', 'gauge'],
  ['responsiveDesign', 'monitorSmartphone'],
  ['contentArchitecture', 'fileText'],
  ['apiDesign', 'workflow'],
  ['codeQuality', 'fileCheck'],
  ['requirements', 'clipboardList'],
  ['clientCollaboration', 'messagesSquare'],
  ['teamLeadership', 'usersRound'],
  ['projectDelivery', 'rocket'],
] as const satisfies readonly (readonly [string, IconName])[]

export function SkillsSection() {
  const copy = useCopy()

  return <section className="frame skills section-rule" id="skills" aria-labelledby="skills-heading">
    <h2 className="section-heading" id="skills-heading"><TitleText>{copy.skillsLabel}</TitleText></h2>
    <LoopRow label={copy.skillsLabel} items={skills.map(([id, icon]) => ({
      node: <div className="skill-loop-card">
        <Icon name={icon} size={28} />
        <span>{copy.skillNames[id]}</span>
      </div>,
    }))} />

    <TechnologiesSection />
  </section>
}
