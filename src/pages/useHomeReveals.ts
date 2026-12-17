import { useLayoutEffect, type RefObject } from 'react'

const revealSelector = '[data-home-reveal], [data-home-stagger] > :not([data-home-stagger-contents]), [data-home-stagger-contents] .project-card'
const staggerStep = 72
const maxDelay = 288
const viewportInset = 24
const visibleFraction = .12

export function useHomeReveals(homepage: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = homepage.current
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    if (!root || reducedMotion.matches || !('IntersectionObserver' in window) || !root.animate) return

    const targets = Array.from(root.querySelectorAll<HTMLElement>(revealSelector))
    const order = new Map(targets.map((target, index) => [target, index]))
    const pending = new Set(targets)
    const active = new Map<HTMLElement, Animation>()

    function settle(target: HTMLElement) {
      pending.delete(target)
      target.removeAttribute('data-home-pending')
      observer.unobserve(target)
    }

    function reveal(entered: HTMLElement[]) {
      const batch = new Set(entered)
      // Start each grid row together, even if its cards cross the threshold on different frames.
      for (const target of entered) {
        const grid = target.closest<HTMLElement>('[data-home-stagger]')
        if (grid?.dataset.homeStagger !== 'rows') continue
        const row = target.offsetTop
        for (const sibling of grid.querySelectorAll<HTMLElement>(revealSelector)) {
          if (pending.has(sibling) && sibling.offsetTop === row) batch.add(sibling)
        }
      }

      const ordered = Array.from(batch).sort((a, b) => order.get(a)! - order.get(b)!)
      const groups = new Map<string | Element, { row?: number; nextDelay: number }>()

      for (const target of ordered) {
        if (!pending.has(target)) continue
        settle(target)
        if (reducedMotion.matches || target.hasAttribute('data-home-revealed') || document.documentElement.dataset.projectTransition === 'back' || target.matches(':focus-within') || target.closest('[data-mobile-disclosure]')) continue

        const container = target.closest<HTMLElement>('[data-home-stagger]')
        const name = target.dataset.homeReveal
        const group = name === undefined ? container ?? target : name || target
        const row = container?.dataset.homeStagger === 'rows' ? target.offsetTop : undefined
        const previous = groups.get(group)
        const delay = previous && previous.row === row ? previous.nextDelay : 0
        groups.set(group, { row, nextDelay: Math.min(delay + staggerStep, maxDelay) })

        const animation = target.animate(
          [{ opacity: 'var(--home-reveal-opacity)', translate: '0 var(--home-reveal-distance)' }, { opacity: 1, translate: '0 0' }],
          { duration: 640, delay, easing: 'cubic-bezier(.25, .65, .3, 1)', fill: 'backwards' },
        )
        active.set(target, animation)
        animation.onfinish = () => active.delete(target)
      }
    }

    const observer = new IntersectionObserver((entries) => {
      reveal(entries.filter((entry) => entry.intersectionRatio >= visibleFraction && pending.has(entry.target as HTMLElement))
        .map((entry) => entry.target as HTMLElement))
    }, { rootMargin: `0px 0px -${viewportInset}px`, threshold: visibleFraction })

    const initiallyVisible = targets.filter((target) => {
      const { top, bottom, height } = target.getBoundingClientRect()
      const visibleHeight = Math.min(bottom, window.innerHeight - viewportInset) - Math.max(top, 0)
      return height > 0 && visibleHeight / height >= visibleFraction
    })
    reveal(initiallyVisible)
    for (const target of pending) {
      target.setAttribute('data-home-pending', '')
      observer.observe(target)
    }

    function onFocus(event: FocusEvent) {
      if (!(event.target instanceof Element)) return
      const target = event.target.closest<HTMLElement>(revealSelector)
      if (!target || !order.has(target)) return
      settle(target)
      active.get(target)?.cancel()
      active.delete(target)
    }

    function stopReveals() {
      observer.disconnect()
      pending.forEach((target) => target.removeAttribute('data-home-pending'))
      pending.clear()
      active.forEach((animation) => animation.cancel())
      active.clear()
    }

    function onMotionChange(event: MediaQueryListEvent) {
      if (event.matches) stopReveals()
    }

    root.addEventListener('focusin', onFocus)
    reducedMotion.addEventListener('change', onMotionChange)
    return () => {
      stopReveals()
      root.removeEventListener('focusin', onFocus)
      reducedMotion.removeEventListener('change', onMotionChange)
    }
  }, [homepage])
}
