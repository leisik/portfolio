import { useSyncExternalStore } from 'react'
import { returnToProjectCard } from './project-transition'

const navigationEvent = 'portfolio:navigate'
const scrollPositions = new Map<string, number>()
// The same module is loaded by the build-time prerender, where there is no window.
const browser = typeof window !== 'undefined'

function subscribe(callback: () => void) {
  window.addEventListener(navigationEvent, callback)
  return () => {
    window.removeEventListener(navigationEvent, callback)
  }
}

function snapshot() {
  return location.pathname + location.search + location.hash
}

if (browser && 'scrollRestoration' in history) history.scrollRestoration = 'manual'
let current = browser ? snapshot() : '/'
let restoreScroll = false
// The URL React renders. It can trail the address bar until a view transition has captured the old page.
let displayed = current

function commit() {
  displayed = snapshot()
  window.dispatchEvent(new Event(navigationEvent))
}

if (browser) {
  window.addEventListener('popstate', (event) => {
    const previous = current
    scrollPositions.set(current, window.scrollY)
    current = snapshot()
    restoreScroll = true
    // The browser already animated this one, for example an iOS swipe back.
    if (event.hasUAVisualTransition || !returnToProjectCard(previous, current, commit, false)) commit()
  })
}

/** `serverUrl` is the page being prerendered. In the browser, hydration uses the real address. */
export function useLocation(serverUrl = '/') {
  return useSyncExternalStore(subscribe, () => displayed, () => browser ? displayed : serverUrl)
}

export function restorePosition(url: string) {
  const anchor = url.split('#')[1]
  const target = anchor && document.getElementById(anchor)
  if (target) {
    target.scrollIntoView({ behavior: restoreScroll || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  } else {
    window.scrollTo({ top: restoreScroll ? scrollPositions.get(url) ?? 0 : 0, behavior: 'instant' })
  }
  // The flag stays set until the next navigation. React StrictMode runs the effect that calls this twice in
  // development, and the second run must restore the same position instead of jumping to the top.
}

export function navigateTo(href: string) {
  if (snapshot() === href) {
    restoreScroll = false
    restorePosition(href)
    return
  }
  const previous = current
  scrollPositions.set(current, window.scrollY)
  history.pushState({ fromPortfolio: true }, '', href)
  current = snapshot()
  restoreScroll = false
  if (!returnToProjectCard(previous, current, commit, true)) commit()
}

export function goBack() {
  if (history.length > 1 && (history.state?.fromPortfolio || document.referrer.startsWith(location.origin + '/'))) {
    history.back()
  } else {
    location.replace('/')
  }
}
