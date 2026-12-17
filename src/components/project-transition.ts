import type { MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { projectsPath } from '../data/projects'

function waitForCover(timeout: number) {
  return new Promise<HTMLElement | null>((resolve) => {
    const find = () => document.querySelector<HTMLElement>('.detail-cover')
    const existing = find()
    if (existing) return resolve(existing)
    const finish = () => {
      observer.disconnect()
      clearTimeout(timer)
      resolve(find())
    }
    const observer = new MutationObserver(() => { if (find()) finish() })
    const timer = setTimeout(finish, timeout)
    observer.observe(document.body, { childList: true, subtree: true })
  })
}

// Grows the clicked thumbnail into the cover image of the project page.
// Unsupported browsers and reduced motion fall through to normal navigation.
export function openProject(event: MouseEvent<HTMLAnchorElement>, href: string, navigateTo: (href: string) => void) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  event.preventDefault()

  const root = document.documentElement
  if ('projectTransition' in root.dataset) return
  const card = event.currentTarget
  let cover: HTMLElement | null = null
  root.dataset.projectTransition = ''
  card.style.viewTransitionName = 'project-cover'

  const transition = document.startViewTransition(async () => {
    card.style.viewTransitionName = ''
    flushSync(() => navigateTo(href))
    cover = await waitForCover(1500)
    window.scrollTo({ top: 0, behavior: 'instant' })
    if (cover) cover.style.viewTransitionName = 'project-cover'
  })
  const cleanUp = () => {
    card.style.viewTransitionName = ''
    if (cover) cover.style.viewTransitionName = ''
    delete root.dataset.projectTransition
  }
  transition.finished.then(cleanUp, cleanUp)
}

const trimSlash = (path: string) => path.replace(/\/+$/, '') || '/'

function isOnScreen(element: HTMLElement) {
  if (element.closest('.project-disclosure:not([data-expanded]) .older-projects')) return false
  const { top, bottom, width, height } = element.getBoundingClientRect()
  const headerBottom = document.querySelector('.sticky-header')?.getBoundingClientRect().bottom ?? 0
  return width > 0 && height > 0 && bottom > headerBottom && top < window.innerHeight
}

// Shrinks the cover back into its card. Returns false when there is nothing to animate,
// in which case the caller should navigate normally.
export function returnToProjectCard(from: string, to: string, commit: () => void, revealCard: boolean) {
  const root = document.documentElement
  if (!document.startViewTransition || 'projectTransition' in root.dataset) return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false

  const fromPath = trimSlash(new URL(from, location.origin).pathname)
  const toPath = trimSlash(new URL(to, location.origin).pathname)
  const list = trimSlash(projectsPath)
  if (!fromPath.startsWith(`${list}/`) || (toPath !== '/' && toPath !== list)) return false

  const cover = document.querySelector<HTMLElement>('.detail-cover')
  if (!cover || !isOnScreen(cover)) return false

  let card: HTMLElement | undefined
  root.dataset.projectTransition = 'back'
  cover.style.viewTransitionName = 'project-cover'

  const transition = document.startViewTransition(() => {
    cover.style.viewTransitionName = ''
    flushSync(commit)
    card = Array.from(document.querySelectorAll<HTMLElement>('a.card-image'))
      .find((link) => trimSlash(new URL((link as HTMLAnchorElement).href).pathname) === fromPath)
    if (!card) return
    if (revealCard && !isOnScreen(card)) card.scrollIntoView({ block: 'center', behavior: 'instant' })
    if (!isOnScreen(card)) return
    const article = card.closest<HTMLElement>('.project-card')
    article?.removeAttribute('data-home-pending')
    article?.getAnimations().forEach((animation) => animation.cancel())
    card.style.viewTransitionName = 'project-cover'
  })
  const cleanUp = () => {
    cover.style.viewTransitionName = ''
    if (card) card.style.viewTransitionName = ''
    delete root.dataset.projectTransition
  }
  transition.finished.then(cleanUp, cleanUp)
  return true
}
