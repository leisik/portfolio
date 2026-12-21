import { renderToString } from 'react-dom/server'
import App from './App'
import { projectPath, projectsFor, projectsPath } from './data/projects'

/** Every page that is prerendered into the build output. */
export const pages = ['/', projectsPath, ...projectsFor('en').map((project) => projectPath(project.slug))]

export function render(url: string) {
  return renderToString(<App prerenderUrl={url} />)
}
