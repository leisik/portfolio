import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { useCopy } from '../components/language-context'
import { Link } from '../components/navigation'
import { Icon } from '../components/portfolio-ui'
import { navigateTo } from '../components/route-state'
import './NotFoundPage.css'

const desktop = '(min-width: 1024px)'
const tablet = '(min-width: 768px)'
const reducedMotion = '(prefers-reduced-motion: reduce)'

type GridSize = {
  columns: number
  rows: number
  interactive: boolean
}

function idleCells(total: number, mobile: boolean) {
  const count = Math.min(total, (mobile ? 7 : 4) + Math.floor(Math.random() * 2))
  const delays = new Map<number, number>()
  while (delays.size < count) {
    const index = Math.floor(Math.random() * total)
    if (!delays.has(index)) delays.set(index, delays.size * 0.6 + Math.random() * 0.3)
  }
  return delays
}

function MemoryField({ columns, rows, interactive, hero }: GridSize & { hero: RefObject<HTMLElement | null> }) {
  const copy = useCopy().notFound
  const grid = useRef<HTMLDivElement>(null)
  const total = columns * rows
  const [idle] = useState(() => idleCells(total, !interactive))
  const [revealed, setRevealed] = useState(() => new Set<number>())
  const complete = revealed.size === total
  const percentage = Math.round(100 * revealed.size / total)

  useLayoutEffect(() => {
    const element = hero.current
    if (!element || !interactive || complete) return

    function collect(event: PointerEvent) {
      if (!element) return
      const { left, top, width, height } = element.getBoundingClientRect()
      const x = event.clientX - left
      const y = event.clientY - top
      if (x < 0 || y < 0 || x >= width || y >= height) return

      const column = Math.floor(x / width * columns)
      const row = Math.floor(y / height * rows)
      const center = row * columns + column
      const hits = [center]
      if (column > 0) hits.push(center - 1)
      if (column < columns - 1) hits.push(center + 1)
      if (row > 0) hits.push(center - columns)
      if (row < rows - 1) hits.push(center + columns)

      setRevealed((previous) => hits.every((index) => previous.has(index))
        ? previous
        : new Set([...previous, ...hits]))
    }

    element.addEventListener('pointermove', collect, { passive: true })
    element.addEventListener('pointerdown', collect, { passive: true })
    return () => {
      element.removeEventListener('pointermove', collect)
      element.removeEventListener('pointerdown', collect)
    }
  }, [columns, rows, interactive, complete, hero])

  useLayoutEffect(() => {
    if (!complete) return

    const started = performance.now()
    const redirect = window.setTimeout(() => navigateTo('/'), 2200)
    const cells = Array.from(grid.current?.children ?? []) as HTMLElement[]
    let frame = 0

    function sweep(now: number) {
      const progress = Math.min(1, (now - started) / 1800)
      cells.forEach((cell, index) => {
        const x = (index % columns + 0.5) / columns
        const y = (Math.floor(index / columns) + 0.5) / rows
        const slashX = 2 * progress - 0.45 + (0.5 - y) * 0.35
        const alpha = Math.max(0, 1 - Math.abs(x - slashX) / 0.28)
        cell.style.setProperty('--sweep-opacity', String(1 - alpha))
      })

      if (progress < 1) frame = requestAnimationFrame(sweep)
    }

    if (!matchMedia(reducedMotion).matches) frame = requestAnimationFrame(sweep)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(redirect)
    }
  }, [columns, rows, complete])

  const gridStyle = { '--columns': columns, '--rows': rows } as CSSProperties

  return <>
    <div className="not-found-grid" ref={grid} style={gridStyle} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => {
        const delay = revealed.size === 0 ? idle.get(index) : undefined
        return <span
          key={index}
          className={revealed.has(index) ? 'not-found-pixel is-revealed' : delay === undefined ? 'not-found-pixel' : 'not-found-pixel is-idle'}
          style={delay === undefined ? undefined : { animationDelay: `${delay}s` }}
        />
      })}
    </div>

    <div className="not-found-status">
      <div role="status">
        {complete && <p className="not-found-restored">
          <strong>{copy.restored}</strong>{' '}
          <span>{copy.redirecting}</span>
        </p>}
      </div>
      {!complete && <div>
        <div className="not-found-progress">
          <span>{copy.covered}</span>
          <div className="not-found-track" role="progressbar" aria-label={copy.progressLabel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
            <span style={{ width: `${percentage}%` }} />
          </div>
          <span className="not-found-percentage" aria-hidden="true">{percentage}%</span>
        </div>
        <p className="not-found-hint">{copy.hint}</p>
      </div>}
    </div>
  </>
}

export default function NotFoundPage() {
  const copy = useCopy().notFound
  const hero = useRef<HTMLElement>(null)
  const [gridSize, setGridSize] = useState<GridSize>()

  useLayoutEffect(() => {
    const element = hero.current
    if (!element) return
    const desktopQuery = matchMedia(desktop)
    const tabletQuery = matchMedia(tablet)

    function measure() {
      if (!element) return
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height) return
      const size = desktopQuery.matches
        ? { columns: 12, rows: 6, interactive: true }
        : tabletQuery.matches
          ? { columns: 11, rows: 11, interactive: true }
          : { columns: 7, rows: Math.max(1, Math.round(height / (width / 7))), interactive: false }

      setGridSize((previous) => previous?.columns === size.columns && previous.rows === size.rows ? previous : size)
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    desktopQuery.addEventListener('change', measure)
    tabletQuery.addEventListener('change', measure)
    return () => {
      observer.disconnect()
      desktopQuery.removeEventListener('change', measure)
      tabletQuery.removeEventListener('change', measure)
    }
  }, [])

  return <section className="not-found" ref={hero} aria-labelledby="not-found-title">
    <div className="not-found-content">
      <p className="not-found-code" aria-hidden="true">404</p>
      <div className="not-found-details">
        <div className="not-found-copy">
          <h1 className="not-found-title" id="not-found-title">{copy.heading}</h1>
          <p className="not-found-description">{copy.description}</p>
          <div className="actions">
            <Link className="button button-dark inline-flex items-center gap-2" href="/">
              <Icon name="previous" size={15} />{copy.home}
            </Link>
          </div>
        </div>
        {gridSize && <MemoryField key={`${gridSize.columns}x${gridSize.rows}`} {...gridSize} hero={hero} />}
      </div>
    </div>
  </section>
}
