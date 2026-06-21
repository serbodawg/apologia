import en from '@/locales/en.json'
import pl from '@/locales/pl.json'
import ru from '@/locales/ru.json'
import ar from '@/locales/ar.json'

export const locales = ['en', 'pl', 'ru', 'ar'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

const messages: Record<Locale, Record<string, unknown>> = {
  en,
  pl,
  ru,
  ar,
}

export function getMessages(locale: Locale): Record<string, unknown> {
  return messages[locale] || messages[defaultLocale]
}

export function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split('.')
  let value: unknown = obj

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key]
    } else {
      return path
    }
  }

  return typeof value === 'string' ? value : path
}
