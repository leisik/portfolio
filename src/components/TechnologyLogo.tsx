import { useState } from 'react'
import { localTechnologyIcons, technologyLogo } from '../data/technologies'
import { Icon } from './portfolio-ui'

export function TechnologyLogo({ name }: { name: string }) {
  const [failed, setFailed] = useState(false)
  const logo = technologyLogo(name)

  if (!logo || failed) {
    const fallback = localTechnologyIcons[name]
    return fallback ? <Icon name={fallback} size={19} /> : null
  }

  return <img className={logo.monochrome ? 'technology-logo technology-logo-mono' : 'technology-logo'}
    src={logo.src} alt="" width={18} height={18} loading="lazy" decoding="async"
    onError={() => setFailed(true)} />
}
