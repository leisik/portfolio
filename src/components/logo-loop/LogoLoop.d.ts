import type { ReactElement, ReactNode } from 'react'

export default function LogoLoop(props: {
  logos: { node: ReactNode }[]
  ariaLabel: string
  className?: string
  direction: 'left' | 'right'
  speed: number
  gap: number
  logoHeight: number
  hoverSpeed: number
  fadeOutWidth: number
  intro: boolean
}): ReactElement
