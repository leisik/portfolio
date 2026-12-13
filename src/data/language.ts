import en from './content.en.json' with { type: 'json' }
import pl from './content.pl.json' with { type: 'json' }

export type Language = 'en' | 'pl'
export const content: Record<Language, typeof en> = { en, pl }

export function format(message: string, values: Record<string, string>) {
  return message.replace(/\{(\w+)\}/g, (placeholder, key: string) => values[key] ?? placeholder)
}
