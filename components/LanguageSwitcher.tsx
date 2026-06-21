'use client'

import { useContext } from 'react'
import { LanguageContext } from '@/providers/LanguageProvider'
import { type Locale, locales } from '@/lib/translations'

const labels: Record<Locale, string> = {
  en: 'EN',
  pl: 'PL',
  ru: 'RU',
  ar: 'AR',
}

export function LanguageSwitcher() {
  const { locale, setLocale } = useContext(LanguageContext)

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      className="bg-transparent border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-1 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
      aria-label="Select language"
    >
      {locales.map((l) => (
        <option key={l} value={l}>{labels[l]}</option>
      ))}
    </select>
  )
}
