import { useEffect, useState } from 'react'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'

export function ThemeToggle() {
  const copy = useCopy()
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme !== 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#161411' : '#F5F3EE')
  }, [dark])

  // Follow the system setting until the visitor picks a theme.
  useEffect(() => {
    const scheme = window.matchMedia('(prefers-color-scheme: light)')
    function followSystem() {
      try {
        if (localStorage.getItem('portfolio-theme')) return
      } catch {
        // Nothing can be saved, so keep following the system.
      }
      setDark(!scheme.matches)
    }
    scheme.addEventListener('change', followSystem)
    return () => scheme.removeEventListener('change', followSystem)
  }, [])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    setDark(!dark)

    try {
      localStorage.setItem('portfolio-theme', next)
    } catch {
      // The selected theme still applies for this visit.
    }
  }

  return <button className="theme-toggle" type="button" aria-label={copy.darkMode} aria-pressed={dark} title={dark ? copy.lightAction : copy.darkAction} onClick={toggle}>
    <Icon name={dark ? 'sun' : 'moon'} size={18} />
  </button>
}
