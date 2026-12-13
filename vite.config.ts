import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { projectsFor } from './src/data/projects.ts'

export default defineConfig(({ mode }) => {
  const siteUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL
  const origin = siteUrl ? new URL(siteUrl).origin : undefined
  const projectRoutes = ['/projects', ...projectsFor('en').map(({ slug }) => `/projects/${encodeURIComponent(slug)}`)]
  return {
    plugins: [
      react(),
      {
        name: 'portfolio-pages',
        apply: 'build',
        generateBundle: {
          order: 'post',
          handler(_, bundle) {
            const index = bundle['index.html']
            if (index?.type !== 'asset' || typeof index.source !== 'string') {
              this.error('The portfolio build did not generate index.html.')
            }

            this.emitFile({
              type: 'asset',
              fileName: '404.html',
              source: index.source
                .replace('<head>', '<head>\n    <meta name="robots" content="noindex, nofollow" data-not-found />')
                .replace(/<title>.*?<\/title>/, '<title>404 Page not found</title>'),
            })
            this.emitFile({
              type: 'asset',
              fileName: '_redirects',
              source: projectRoutes.map((route) => `${route} /index.html 200`).join('\n') + '\n',
            })

            if (!origin) return
            if (!/^https?:/.test(origin)) throw new Error('VITE_SITE_URL must be an HTTP(S) URL.')
            const entries = ['/', ...projectRoutes].map((route) => `  <url><loc>${origin}${route}</loc></url>`).join('\n')
            this.emitFile({
              type: 'asset',
              fileName: 'sitemap.xml',
              source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
            })
          },
        },
        transformIndexHtml(html) {
          return origin ? html.replace('content="/projects/next-stop-earth.png"', `content="${origin}/projects/next-stop-earth.png"`) : html
        },
      },
    ],
  }
})
