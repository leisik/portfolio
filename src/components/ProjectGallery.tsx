import { useRef, useState } from 'react'
import type { Project } from '../data/projects'
import { format } from '../data/language'
import { useCopy } from './language-context'
import { Icon, Tags } from './portfolio-ui'
import { Link } from './navigation'

export function ProjectGallery({ featured }: { featured: Project[] }) {
  const copy = useCopy()
  const wrap = (index: number) => (index + featured.length) % featured.length
  const [active, setActive] = useState(0)
  const [drag, setDrag] = useState(0)
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null)
  const suppressClick = useRef(false)
  const project = featured[active]
  const move = (offset: number) => setActive((index) => wrap(index + offset))

  return (
    <div className="showcase relative" role="region" aria-roledescription={copy.carouselType} aria-label={copy.carousel} onKeyDown={(event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    }}>
      <div className="orbit" aria-hidden="true" />
      <div className="project-stage relative"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return
          suppressClick.current = false
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        }}
        onPointerMove={(event) => {
          const start = pointer.current
          if (!start || start.id !== event.pointerId) return
          const delta = event.clientX - start.x
          if (Math.abs(delta) > 8 && Math.abs(delta) > Math.abs(event.clientY - start.y)) {
            event.currentTarget.setPointerCapture(event.pointerId)
            suppressClick.current = true
            setDrag(Math.max(-70, Math.min(70, delta * .55)))
          }
        }}
        onPointerUp={(event) => {
          const start = pointer.current
          if (!start || start.id !== event.pointerId) return
          const delta = event.clientX - start.x
          if (suppressClick.current && Math.abs(delta) >= 42) move(delta < 0 ? 1 : -1)
          pointer.current = null
          setDrag(0)
        }}
        onPointerCancel={() => { pointer.current = null; setDrag(0) }}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }}
      >
        <div className="preview-track" style={{ translate: `${drag}px 0` }} data-dragging={drag !== 0}>
          {featured.map((item, index) => {
            const position = index === active ? 'center' : index === wrap(active - 1) ? 'left' : 'right'
            const preview = <img src={item.image} alt="" width={item.imageWidth} height={item.imageHeight} draggable={false} fetchPriority={index === 0 ? 'high' : 'auto'} />
            return <div key={item.slug} className={`preview preview-${position}`}>
              {position === 'center'
                ? <Link href={`/projects/${item.slug}`} aria-label={format(copy.viewProject, { title: item.title })}>{preview}</Link>
                : <button type="button" onClick={() => setActive(index)} aria-label={format(copy.showProject, { title: item.title })}>{preview}</button>}
            </div>
          })}
        </div>
      </div>
      <div className="carousel-details relative">
        <button className="round-button carousel-prev grid place-items-center" type="button" onClick={() => move(-1)} aria-label={copy.prevProject}><Icon name="previous" size={17} /></button>
        <div className="project-meta" aria-live="polite">
          <h2>{project.title}</h2><p>{project.description}</p><Tags project={project} limit={3} />
        </div>
        <button className="round-button carousel-next grid place-items-center" type="button" onClick={() => move(1)} aria-label={copy.nextProject}><Icon name="next" size={17} /></button>
      </div>
      <div className="dots flex justify-center">
        {featured.map((item, index) => <button key={item.slug} type="button" aria-label={format(copy.selectProject, { title: item.title })} aria-pressed={index === active} onClick={() => setActive(index)} />)}
      </div>
    </div>
  )
}
