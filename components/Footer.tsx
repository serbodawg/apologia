'use client'

import { useTranslation } from '@/hooks/useTranslation'

export function Footer() {
  const { t, dir } = useTranslation()

  return (
    <footer className="border-t border-gray-200/70 dark:border-gray-700/40 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm mt-12" dir={dir}>
      <div className="max-w-5xl mx-auto px-4 py-6 text-center text-sm text-gray-400 dark:text-gray-500">
        <p>&copy; {new Date().getFullYear()} {t('app.name')}. {t('app.tagline')}.</p>
      </div>
    </footer>
  )
}
