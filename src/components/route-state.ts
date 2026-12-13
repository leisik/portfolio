import { useSyncExternalStore } from 'react'

const navigationEvent = 'portfolio:navigate'
const scrollPositions = new Map<string, number>()

function subscribe(callback: () => void) {
  window.addEventListener('popstate', callback)
  window.addEventListener(navigationEvent, callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener(navigationEvent, callback)
  }
}

function snapshot() {
  return location.pathname + location.search + location.hash
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
let current = snapshot()
let restoreScroll = false
window.addEventListener('popstate', () => {
  scrollPositions.set(current, window.scrollY)
  current = snapshot()
  restoreScroll = true
})

export function useLocation() {
  return useSyncExternalStore(subscribe, snapshot)
}

export function restorePosition(url: string) {
  const anchor = url.split('#')[1]
  const target = anchor && document.getElementById(anchor)
  if (target) {
    target.scrollIntoView({ behavior: restoreScroll || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  } else {
    window.scrollTo({ top: restoreScroll ? scrollPositions.get(url) ?? 0 : 0, behavior: 'instant' })
  }
  restoreScroll = false
}

export function navigateTo(href: string) {
  if (snapshot() === href) {
    restorePosition(href)
    return
  }
  scrollPositions.set(current, window.scrollY)
  history.pushState(null, '', href)
  current = snapshot()
  restoreScroll = false
  window.dispatchEvent(new Event(navigationEvent))
}
