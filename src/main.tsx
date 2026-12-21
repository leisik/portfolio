import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initialLanguage } from './components/initial-language.ts'

const root = document.getElementById('root')!
const app = <StrictMode><App /></StrictMode>

// The prerendered HTML is English. Hydrate it for English visitors, and replace it for everyone else.
if (root.hasChildNodes() && initialLanguage() === 'en') {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
