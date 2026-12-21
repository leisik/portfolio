import en from './content.en.json' with { type: 'json' }
import pl from './content.pl.json' with { type: 'json' }

export type Language = 'en' | 'pl'

/** Text for each plural category of the language, as `Intl.PluralRules` names them. English needs two, Polish four. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }

type Content = Omit<typeof en, 'skillsSection'> & {
  skillsSection: Omit<typeof en['skillsSection'], 'projectCount'> & { projectCount: PluralForms }
}

export const content: Record<Language, Content> = { en, pl }

export function format(message: string, values: Record<string, string>) {
  return message.replace(/\{(\w+)\}/g, (placeholder, key: string) => values[key] ?? placeholder)
}

/** The form of `forms` that suits `count`, with `{count}` filled in: 1 project, 2 projects. 1 projekt, 2 projekty, 5 projektów. */
export function plural(language: Language, forms: PluralForms, count: number) {
  return format(forms[new Intl.PluralRules(language).select(count)] ?? forms.other, { count: String(count) })
}
