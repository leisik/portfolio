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
    'React Hook Form', 'Axios', 'Motion', 'GSAP', 'PWA',
  ],
  backend: [
    'Node.js', 'API', 'REST API', 'GraphQL', 'NextAuth.js', 'Java', 'Bash',
    'Firefly', 'Headless CMS', 'Payload CMS', 'Strapi', 'Sanity', 'DatoCMS', 'WordPress', 'ACF',
  ],
  database: ['MongoDB', 'PostgreSQL', 'Supabase', 'Firebase'],
  integrations: [
    'Airtable', 'Salesforce', 'Plaid', 'Mapbox', 'Geocoding', 'LiveChat', 'Twilio',
    'Resend', 'SendGrid', 'Audio Streaming', 'PDF Generation', 'DocuSign', 'Finance',
    'Web3', 'Blockchain', 'NFT', 'Tokenomics', 'VoLTE', '5G',
  ],
  cloud: [
    'Git', 'Vercel', 'AWS', 'Amazon S3', 'Azure', 'Heroku', 'Linux', 'GitHub Actions', 'CI/CD', 'Turborepo',
  ],
  quality: ['Vitest', 'Playwright', 'WCAG', 'SEO'],
  ai: ['Codex', 'Claude', 'CodeRabbit', 'GitHub Copilot'],
  delivery: ['Jira', 'ClickUp', 'Agile', 'Scrum'],
  other: [],
}

export type TechnologyGroup = keyof typeof technologyGroups

const aliases: Record<string, string> = { 'Framer Motion': 'Motion', HTML5: 'HTML', CSS3: 'CSS' }
const projectTechnologies = new Set(
  [...projectsFor('en'), ...projectsFor('pl')].flatMap((project) =>
    project.technologies.map((name) => aliases[name] ?? name),
  ),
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
