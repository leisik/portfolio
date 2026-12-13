import { createContext, useContext } from 'react'
import { content, type Language } from '../data/language'

export const LanguageContext = createContext<Language>('en')

export function useCopy() {
  return content[useContext(LanguageContext)]
}
