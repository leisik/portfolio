// Writes each page's rendered markup into its HTML file in dist/, so the text is there before any JavaScript runs.
// Runs after `vite build` and `vite build --ssr`, which builds the server entry into dist-ssr/.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const serverDist = join(root, 'dist-ssr')
const emptyRoot = '<div id="root"></div>'

const { pages, render } = await import(pathToFileURL(join(serverDist, 'entry-server.js')).href)

for (const page of pages) {
  const file = join(dist, page.slice(1), 'index.html')
  const template = await readFile(file, 'utf8')
  if (!template.includes(emptyRoot)) throw new Error(`${file} has no empty root element to render into.`)
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, template.replace(emptyRoot, () => `<div id="root">${render(page)}</div>`))
}

await rm(serverDist, { recursive: true, force: true })
console.log(`Prerendered ${pages.length} pages.`)
