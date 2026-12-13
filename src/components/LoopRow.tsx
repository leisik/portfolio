import type { ReactNode } from 'react'
import LogoLoop from './logo-loop/LogoLoop'

export function LoopRow({ label, items }: {
  label: string
  items: { node: ReactNode }[]
}) {
  return <div className="loop-row loop-row-skills" data-home-reveal="skills">
    <LogoLoop
      logos={items}
      ariaLabel={label}
      className="loop-viewport"
      direction="right"
      speed={24.15}
      gap={10}
      logoHeight={28}
      hoverSpeed={0}
      fadeOutWidth={0.06}
      intro={false}
    />
  </div>
}
