import type { Language } from '../data/language'
import type { Project } from '../data/projects'
import { metaAttribute, pageMetadata } from '../data/seo'

export function updatePageMetadata(language: Language, path: string, project?: Project) {
  const origin = import.meta.env.VITE_SITE_ORIGIN || location.origin
  const { title, canonical, tags } = pageMetadata(language, path, project, origin)
  const metadata = document.createDocumentFragment()

  if (canonical) {
    const link = document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    link.setAttribute('data-page-meta', '')
    metadata.append(link)
  }

  for (const [key, value] of Object.entries(tags)) {
    if (!value) continue
    const meta = document.createElement('meta')
    meta.setAttribute(metaAttribute(key), key)
    meta.content = value
    meta.setAttribute('data-page-meta', '')
    metadata.append(meta)
  }

  document.documentElement.lang = language
  document.title = title
  document.head.querySelectorAll('[data-page-meta]').forEach((element) => element.remove())
  document.head.append(metadata)
}
