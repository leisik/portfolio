import { useState, type ReactNode } from 'react'
import LogoLoop from './logo-loop/LogoLoop'
import { useCopy } from './language-context'

export function LoopRow({ label, items }: {
  label: string
  items: { node: ReactNode }[]
}) {
  const copy = useCopy()
  const [paused, setPaused] = useState(false)

  return <div className="loop-row loop-row-skills" data-home-reveal="skills">
    <LogoLoop
      logos={items}
      ariaLabel={label}
      className="loop-viewport"
      direction="right"
      speed={paused ? 0 : 24.15}
      gap={10}
      logoHeight={28}
      hoverSpeed={0}
      fadeOutWidth={0.06}
      intro={false}
    />
    <button className="loop-pause" type="button" onClick={() => setPaused(!paused)}>
      {paused ? copy.playSkills : copy.pauseSkills}
    </button>
  </div>
}
