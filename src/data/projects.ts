import archiveEn from './projects.en.json' with { type: 'json' }
import archivePl from './projects.pl.json' with { type: 'json' }
import type { Language } from './language.ts'

export const projectsPath = '/projects/'

export function projectPath(slug: string) {
  return `${projectsPath}${encodeURIComponent(slug)}/`
}

export type ProjectType = 'commercial' | 'nonprofit'

/** A role told as a short case study, for projects where the numbers matter. */
export interface RoleBreakdown {
  problem: string
  actions: string[]
  results: string[]
}

export interface Project {
  id: string
  slug: string
  title: string
  projectType?: ProjectType
  createdAt: { start: string; end: string }
  description: string
  excerpt?: string
  technologies: string[]
  image: string
  mobileImage?: string
  coverAlt?: string
  imageWidth?: number
  imageHeight?: number
  livePreview?: boolean
  problem?: string
  solution?: string
  role?: string
  roleBreakdown?: RoleBreakdown
  features?: string[]
  screenshots?: { src: string; alt: string }[]
  demo?: string | null
  repository?: string | null
  website?: string | null
}

const imageDimensions: Partial<Record<string, readonly [width: number, height: number]>> = {
  '/projects/landing-banach.png': [1920, 930],
  '/projects/landing-soundoshi.png': [1920, 932],
  '/projects/paybsv.jpg': [1920, 938],
  '/projects/wiesz-czemu-mowi-sie-tu-szyfrem.jpg': [1920, 938],
  '/projects/kupbsv.png': [1920, 937],
  '/projects/soundoshi.jpg': [1920, 1080],
  '/projects/calo.jpg': [1920, 937],
  '/projects/next-stop-earth.jpg': [1920, 938],
  '/projects/ask-sustainable.png': [1903, 926],
  '/projects/adchitects.png': [1920, 935],
  '/projects/sbg-funding.jpg': [1920, 936],
  '/projects/codeway.jpg': [1920, 937],
  '/projects/tn-museum.jpg': [1920, 937],
  '/projects/betting-league.png': [1920, 934],
}

// Phone-sized captures used by the stories viewer, in public/projects/mobile/<slug>.jpg.
const mobileCaptures = new Set(['landing-banach', 'landing-soundoshi', 'paybsv', 'wiesz-czemu-mowi-sie-tu-szyfrem', 'kupbsv', 'soundoshi', 'calo', 'next-stop-earth', 'ask-sustainable', 'adchitects', 'sbg-funding', 'codeway', 'tn-museum', 'betting-league'])

const polishArchive = new Map(archivePl.map((project) => [project.id, project]))
// SBG Funding is shown first, ahead of newer projects. Everything else follows newest first.
const pinnedFirstId = 'project-11'
const newestFirst = [...archiveEn].sort((a, b) =>
  Number(b.id === pinnedFirstId) - Number(a.id === pinnedFirstId) ||
  b.createdAt.end.localeCompare(a.createdAt.end) ||
  b.createdAt.start.localeCompare(a.createdAt.start),
)

export function projectsFor(language: Language): Project[] {
  return newestFirst.map((original) => {
    const item = language === 'pl' ? polishArchive.get(original.id) ?? original : original
    const [imageWidth, imageHeight] = imageDimensions[item.image] ?? []
    const { projectType } = original
    const slug = original.image.split('/').pop()!.replace(/\.[^.]+$/, '')
    return {
      id: original.id,
      slug,
      title: item.title,
      projectType: projectType === 'commercial' || projectType === 'nonprofit' ? projectType : undefined,
      createdAt: original.createdAt,
      description: item.description,
      excerpt: item.excerpt,
      technologies: item.technologies,
      image: item.image,
      mobileImage: mobileCaptures.has(slug) ? `/projects/mobile/${slug}.jpg` : undefined,
      coverAlt: item.coverAlt,
      imageWidth,
      imageHeight,
      livePreview: original.livePreview,
      role: item['my-role'],
      roleBreakdown: item.roleBreakdown,
      features: item.features,
      demo: item.demoUrl,
      repository: item.sourceUrl?.startsWith('https://github.com/') ? item.sourceUrl : undefined,
      website: item.sourceUrl?.startsWith('https://github.com/') ? undefined : item.sourceUrl,
    }
  })
}
