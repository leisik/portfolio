import { useId, useRef, useState, type CSSProperties } from 'react'
import { format } from '../data/language'
import { technologiesByGroup, technologyName } from '../data/technologies'
import FolderFloat, { folderNoteRowHeight } from './folder-float/FolderFloat'
import { useCopy } from './language-context'
import { TitleText } from './TitleText'

export function TechnologyFolders() {
  const copy = useCopy()

  return <section className="frame technology-folders section-rule" aria-labelledby="technology-folders-heading">
    <h2 className="section-heading" id="technology-folders-heading"><TitleText>{copy.technologyHeading}</TitleText></h2>
    <ul className="technology-folder-grid">
      {technologiesByGroup.map(({ id, names }) => <TechnologyFolder key={id} label={copy.technologyGroups[id]} names={names} />)}
    </ul>
  </section>
}

function TechnologyFolder({ label, names }: { label: string; names: string[] }) {
  const copy = useCopy()
  const localizedNames: Record<string, string> = copy.technologyNames
  const detailsId = useId()
  const tile = useRef<HTMLLIElement>(null)
  const [open, setOpen] = useState(false)
  const entries = names.map((name) => ({
    value: name,
    label: localizedNames[name] ?? technologyName(name),
  }))
  const noteRows = Math.ceil(entries.length / 2)

  return <li ref={tile} className="technology-folder-tile" data-open={open} style={{
    '--folder-open-padding': `${32 + (noteRows - 1) * folderNoteRowHeight}px`,
  } as CSSProperties}>
    <FolderFloat
      trigger="hover"
      hoverBoundary={tile}
      className="technology-folder"
      label={label}
      sublabel={format(copy.technologyFolderCount, { count: String(names.length) })}
      items={entries}
      width={194}
      height={110}
      spread={96}
      lift={20}
      openDuration={430}
      stagger={18}
      drift={0.24}
      flapAngle={27}
      restAngle={8}
      folderColor="var(--line)"
      frontColor="var(--surface)"
      paperColor="var(--quiet-accent)"
      itemColor="var(--control)"
      itemTextColor="var(--ink)"
      labelColor="var(--ink)"
      closeOnSelect={false}
      onOpenChange={setOpen}
      controls={detailsId}
    />
  </li>
}
