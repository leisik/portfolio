import archiveEn from './projects.en.json' with { type: 'json' }
import archivePl from './projects.pl.json' with { type: 'json' }
import type { Language } from './language.ts'

export interface Project {
  id: string
  slug: string
  title: string
  description: string
  technologies: string[]
  image: string
  overview?: string
  problem?: string
  solution?: string
  role: string
  features?: string[]
  screenshots?: { src: string; alt: string }[]
  demo?: string | null
  repository?: string | null
  website?: string | null
}

const featuredIds = new Set(['project-08', 'project-10', 'project-11'])

export function featuredProjects(projects: Project[]): Project[] {
  return projects.filter((project) => featuredIds.has(project.id))
}

const polishArchive = new Map(archivePl.map((project) => [project.id, project]))
const newestFirst = [...archiveEn].sort((a, b) =>
  b.createdAt.end.localeCompare(a.createdAt.end) ||
  b.createdAt.start.localeCompare(a.createdAt.start),
)

export function projectsFor(language: Language): Project[] {
  return newestFirst.map((original) => {
    const item = language === 'pl' ? polishArchive.get(original.id) ?? original : original
    return {
      id: original.id,
      slug: original.image.split('/').pop()!.replace(/\.[^.]+$/, ''),
      title: item.title,
      description: item.description,
      technologies: item.technologies,
      image: item.image,
      role: item['my-role'],
      demo: item.demoUrl,
      repository: item.sourceUrl?.startsWith('https://github.com/') ? item.sourceUrl : undefined,
      website: item.sourceUrl?.startsWith('https://github.com/') ? undefined : item.sourceUrl,
    }
  })
}
