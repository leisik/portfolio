import type { ReactNode } from 'react'
import LogoLoop from './logo-loop/LogoLoop'

export function LoopRow({ label, variant, items }: {
  label: string
  variant: 'skills' | 'technology'
  items: { node: ReactNode }[]
}) {
  const isSkills = variant === 'skills'

  return <div className={`loop-row loop-row-${variant}`}>
    <LogoLoop
      logos={items}
      ariaLabel={label}
      className="loop-viewport"
      direction={isSkills ? 'right' : 'left'}
      speed={21}
      gap={10}
      logoHeight={isSkills ? 28 : 18}
      hoverSpeed={0}
      fadeOutWidth={0.06}
      intro={false}
    />
  </div>
}
