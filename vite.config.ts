import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { projectsFor } from './src/data/projects.ts'

export default defineConfig(({ mode }) => {
  const siteUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL
  const origin = siteUrl ? new URL(siteUrl).origin : undefined
  return {
    plugins: [
      react(),
      {
        name: 'portfolio-sitemap',
        apply: 'build',
        generateBundle() {
          if (!origin) return
          if (!/^https?:/.test(origin)) throw new Error('VITE_SITE_URL must be an HTTP(S) URL.')
          const routes = ['/', '/projects', ...projectsFor('en').map(({ slug }) => `/projects/${encodeURIComponent(slug)}`)]
          const entries = routes.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n')
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
          })
        },
        transformIndexHtml(html) {
          return origin ? html.replace('content="/projects/next-stop-earth.png"', `content="${origin}/projects/next-stop-earth.png"`) : html
        },
      },
    ],
  }
})
