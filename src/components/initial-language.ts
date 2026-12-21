import type { Language } from '../data/language'

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem('portfolio-language')
    if (saved === 'pl' || saved === 'en') return saved
  } catch {
    // Storage is unavailable, so fall back to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith('pl') ? 'pl' : 'en'
}
