import type { IconName } from '../components/portfolio-ui'
import { projectsFor } from './projects.ts'
import logoCatalog from './technology-logos.json' with { type: 'json' }

export const localTechnologyIcons: Partial<Record<string, IconName>> = {
  React: 'react', 'Next.js': 'nextjs', TypeScript: 'typescript',
  'Node.js': 'node', MongoDB: 'mongo', Git: 'git',
}

const logos: Partial<Record<string, { file: string; monochrome: boolean }>> = logoCatalog

export function technologyLogo(name: string) {
  const logo = logos[name]
  return logo ? { src: `/technology-logos/${logo.file}`, monochrome: logo.monochrome } : undefined
}

const technologyGroups = {
  frontend: [
    'React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'JavaScript', 'HTML', 'CSS', 'Material UI', 'Redux', 'Zustand', 'React Query',
    'React Hook Form', 'Axios', 'Motion', 'GSAP', 'PWA', 'SCSS Modules', 'shadcn/ui',
  ],
  backend: [
    'Node.js', 'API', 'REST API', 'GraphQL', 'NextAuth.js',
    'Headless CMS', 'Payload CMS', 'Strapi', 'Sanity', 'DatoCMS', 'WordPress', 'ACF', 'Java', 'Bash',
  ],
  database: ['MongoDB', 'PostgreSQL', 'Supabase', 'Firebase'],
  integrations: [
    'Airtable', 'Salesforce', 'Plaid', 'Mapbox', 'Geocoding', 'LiveChat', 'Twilio',
    'Resend', 'SendGrid', 'DocuSign', 'API-Football',
  ],
  // What the products were about. Shown with the frontend, after the frontend technologies.
  domain: ['Web3', 'Blockchain', 'Audio Streaming', 'PDF Generation', 'Finance'],
  cloud: [
    'Git', 'Vercel', 'AWS', 'Amazon S3', 'Azure', 'Heroku', 'Linux', 'GitHub Actions', 'CI/CD', 'Turborepo',
  ],
  quality: ['Playwright', 'WCAG', 'SEO', 'ESLint', 'Husky'],
  ai: ['Codex', 'Claude', 'CodeRabbit', 'GitHub Copilot'],
  delivery: ['Jira', 'ClickUp', 'Agile', 'Scrum'],
  other: [],
}

export type TechnologyGroup = keyof typeof technologyGroups

const aliases: Record<string, string> = {
  'Framer Motion': 'Motion', HTML5: 'HTML', CSS3: 'CSS',
  'Next.js 16': 'Next.js', 'React 19': 'React', 'Tailwind CSS 4': 'Tailwind CSS',
}

// Versioned tags ("Next.js 16") are the same skill as the plain name.
export function normalizeTechnology(name: string) {
  return aliases[name] ?? name.replace(/\s+\d+(\.\d+)*$/, '')
}

// Still shown on project pages, but not as skill chips: either implied by other skills (React and TypeScript
// cover HTML, CSS and JavaScript) or too narrow to be a skill of their own.
export const hiddenFromSkills = new Set(['HTML', 'CSS', 'JavaScript', 'App Router', 'Web Push', 'Tokenomics', 'Server Actions', 'React Player', 'NFT'])

// Using the key means using the values too, so projects don't need to tag both.
const implications: Record<string, string[]> = {
  'Next.js': ['React', 'Node.js'],
  'NextAuth.js': ['Next.js'],
  'Material UI': ['React'],
  Zustand: ['React'],
  Redux: ['React'],
  'React Query': ['React'],
  'React Hook Form': ['React'],
  'React Player': ['React'],
  Motion: ['React'],
  Supabase: ['PostgreSQL'],
  'Amazon S3': ['AWS'],
  GraphQL: ['API'],
  'REST API': ['API'],
}

/** Every technology a project uses, including the ones its tags imply. */
export function technologiesUsedBy(tags: string[]) {
  const used = new Set<string>()
  const pending = tags.map(normalizeTechnology)
  for (let name = pending.pop(); name !== undefined; name = pending.pop()) {
    if (used.has(name)) continue
    used.add(name)
    pending.push(...(implications[name] ?? []))
  }
  return used
}

const projectTechnologies = new Set(
  [...projectsFor('en'), ...projectsFor('pl')].flatMap((project) => project.technologies.map(normalizeTechnology)),
)
const knownTechnologies = new Set(Object.values(technologyGroups).flat())

export const technologiesByGroup = (Object.keys(technologyGroups) as TechnologyGroup[]).map((id) => ({
  id,
  names: id === 'other'
    ? [...projectTechnologies].filter((name) => !knownTechnologies.has(name)).sort()
    : technologyGroups[id],
})).filter(({ names }) => names.length > 0)

export function technologyName(name: string) {
  switch (name) {
    case 'HTML': return 'HTML / HTML5'
    case 'CSS': return 'CSS / CSS3'
    case 'Motion': return 'Motion (Framer Motion)'
    default: return name
  }
}
