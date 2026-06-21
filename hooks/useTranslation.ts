'use client'

import { useContext, useMemo } from 'react'
import { LanguageContext } from '@/providers/LanguageProvider'
import { getMessages, getNestedValue } from '@/lib/translations'

export function useTranslation() {
  const { locale, dir } = useContext(LanguageContext)

  const t = useMemo(() => {
    const messages = getMessages(locale)

    return (path: string, params?: Record<string, string | number>): string => {
      let text = getNestedValue(messages, path)
      if (params) {
        for (const [key, value] of Object.entries(params)) {
          text = text.replace(`{${key}}`, String(value))
        }
      }
      return text
    }
  }, [locale])

  return { t, locale, dir }
}
