import { content, format, type Language } from './language.ts'
import { profile } from './profile.ts'
import { projectPath, projectsPath, type Project } from './projects.ts'

export function pagePath(url: string) {
  const pathname = url.split(/[?#]/)[0].replace(/\/index\.html$/, '/')
  return pathname.endsWith('/') ? pathname : pathname + '/'
}

export function pageMetadata(language: Language, path: string, project: Project | undefined, origin: string) {
  const copy = content[language]
  const home = path === '/'
  const archive = path === projectsPath
  const title = home
    ? `${profile.name} · ${copy.seoTitle}`
    : `${project?.title ?? (archive ? copy.allProjects : copy.notFound.title)} · ${profile.name}`

  if (!home && !archive && !project) {
    return { title, canonical: '', tags: { description: copy.notFound.description, robots: 'noindex, nofollow' } }
  }

  const description = project?.description ??
    format(archive ? copy.archiveSeoDescription : copy.seoDescription, { name: profile.name })
  const canonical = origin ? origin + (project ? projectPath(project.slug) : path) : ''
  const imagePath = project?.image ?? '/images/social-card.jpg'
  const image = origin + imagePath
  const imageAlt = project ? format(copy.coverAlt, { title: project.title }) : `${profile.name} · ${copy.seoTitle}`

  return {
    title,
    canonical,
    tags: {
      description,
      'og:type': 'website',
      'og:site_name': profile.name,
      'og:title': title,
      'og:description': description,
      'og:url': canonical,
      'og:locale': language === 'pl' ? 'pl_PL' : 'en_US',
      'og:image': image,
      'og:image:type': imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg',
      'og:image:width': String(project ? project.imageWidth ?? '' : 1200),
      'og:image:height': String(project ? project.imageHeight ?? '' : 630),
      'og:image:alt': imageAlt,
      'twitter:card': 'summary_large_image',
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image': image,
      'twitter:image:alt': imageAlt,
    },
  }
}

export function metaAttribute(key: string) {
  return key.startsWith('og:') ? 'property' : 'name'
}
