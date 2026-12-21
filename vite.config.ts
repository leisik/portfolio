import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { projectPath, projectsFor, projectsPath, type Project } from './src/data/projects.ts'
import { metaAttribute, pageMetadata, pagePath } from './src/data/seo.ts'

const escapedCharacters: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }

function escapeMarkup(value: string) {
  return value.replace(/[&<>"]/g, (character) => escapedCharacters[character])
}

function renderMetadata(html: string, pathname: string, project: Project | undefined, origin: string) {
  const { title, canonical, tags } = pageMetadata('en', pathname, project, origin)
  const head = [`<title>${escapeMarkup(title)}</title>`]
  if (canonical) head.push(`<link rel="canonical" href="${escapeMarkup(canonical)}" data-page-meta />`)
  for (const [key, value] of Object.entries(tags)) {
    if (value) head.push(`<meta ${metaAttribute(key)}="${key}" content="${escapeMarkup(value)}" data-page-meta />`)
  }
  return html.replace('<!-- page-metadata -->', () => head.join('\n    '))
}

export default defineConfig(({ mode, isPreview, isSsrBuild }) => {
  const siteUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL || (process.env.NETLIFY ? process.env.URL : undefined)
  const site = siteUrl ? new URL(siteUrl) : undefined
  if (site && site.protocol !== 'https:' && site.protocol !== 'http:') {
    throw new Error('VITE_SITE_URL must be an HTTP(S) URL.')
  }
  const origin = site?.origin ?? ''
  const routes = new Map<string, Project | undefined>([['/', undefined], [projectsPath, undefined]])
  for (const project of projectsFor('en')) routes.set(projectPath(project.slug), project)

  return {
    appType: isPreview ? 'mpa' : 'spa',
    define: { 'import.meta.env.VITE_SITE_ORIGIN': JSON.stringify(origin) },
    plugins: [
      react(),
      {
        name: 'portfolio-pages',
        transformIndexHtml(html, context) {
          if (!context.server) return html
          const pathname = pagePath(context.originalUrl ?? '/')
          return renderMetadata(html, pathname, routes.get(pathname), origin)
        },
        configurePreviewServer(server) {
          server.middlewares.use((request, response, next) => {
            const [pathname, query] = (request.url ?? '/').split(/\?(.*)/s)
            if ((request.method === 'GET' || request.method === 'HEAD') &&
                !pathname.endsWith('/') && routes.has(pathname + '/')) {
              response.writeHead(308, { Location: pathname + '/' + (query ? '?' + query : '') }).end()
              return
            }
            next()
          })

          return () => {
            server.middlewares.use(async (request, response, next) => {
              if (!request.headers.accept?.includes('text/html') ||
                  (request.method !== 'GET' && request.method !== 'HEAD') ||
                  routes.has(pagePath(request.url ?? '/'))) {
                next()
                return
              }
              try {
                const html = await readFile(resolve(server.config.root, server.config.build.outDir, '404.html'))
                response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
                response.end(request.method === 'HEAD' ? undefined : html)
              } catch (error) {
                next(error)
              }
            })
          }
        },
        generateBundle: {
          order: 'post',
          handler(_, bundle) {
            // The server build only feeds scripts/prerender.mjs. The pages come from the client build.
            if (isSsrBuild) return
            const index = bundle['index.html']
            if (index?.type !== 'asset' || typeof index.source !== 'string') {
              this.error('The portfolio build did not generate index.html.')
            }

            const template = index.source
            index.source = renderMetadata(template, '/', undefined, origin)
            for (const [pathname, project] of routes) {
              if (pathname === '/') continue
              this.emitFile({
                type: 'asset',
                fileName: `${pathname.slice(1)}index.html`,
                source: renderMetadata(template, pathname, project, origin),
              })
            }
            this.emitFile({
              type: 'asset',
              fileName: '404.html',
              source: renderMetadata(template, '/404.html', undefined, origin),
            })
            this.emitFile({
              type: 'asset',
              fileName: 'robots.txt',
              source: 'User-agent: *\nAllow: /\n' + (origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''),
            })

            if (origin) {
              const entries = Array.from(routes.keys(), (path) => `  <url><loc>${escapeMarkup(origin + path)}</loc></url>`).join('\n')
              this.emitFile({
                type: 'asset',
                fileName: 'sitemap.xml',
                source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`,
              })
            }
          },
        },
      },
    ],
  }
})
