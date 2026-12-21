import { useEffect, useSyncExternalStore } from 'react'
import { useCopy } from './language-context'
import { Icon } from './portfolio-ui'

// The theme lives on <html>, where the inline script in index.html sets it before the first paint. Reading it
// as an external store keeps the prerendered button (dark) and a light-theme visitor's first render in step.
const themeListeners = new Set<() => void>()

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener)
  return () => { themeListeners.delete(listener) }
}

const themeIsDark = () => document.documentElement.dataset.theme !== 'light'

function applyTheme(dark: boolean) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#161411' : '#F5F3EE')
  themeListeners.forEach((listener) => listener())
}

export function ThemeToggle() {
  const copy = useCopy()
  const dark = useSyncExternalStore(subscribeToTheme, themeIsDark, () => true)

  // Follow the system setting until the visitor picks a theme.
  useEffect(() => {
    const scheme = window.matchMedia('(prefers-color-scheme: light)')
    function followSystem() {
      try {
        if (localStorage.getItem('portfolio-theme')) return
      } catch {
        // Nothing can be saved, so keep following the system.
      }
      applyTheme(!scheme.matches)
    }
    scheme.addEventListener('change', followSystem)
    return () => scheme.removeEventListener('change', followSystem)
  }, [])

  function toggle() {
    const next = dark ? 'light' : 'dark'
    applyTheme(!dark)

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
