'use client'

import { useTranslation } from '@/hooks/useTranslation'

interface Props {
  currentType: string
  onTypeChange: (type: string) => void
}

export function FilterBar({ currentType, onTypeChange }: Props) {
  const { t } = useTranslation()

  const filters = [
    { value: 'all', label: t('home.filterAll') },
    { value: 'pro', label: t('home.filterPro') },
    { value: 'contra', label: t('home.filterContra') },
    { value: 'question', label: t('home.filterQuestion') },
  ]

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => onTypeChange(f.value)}
          className={`px-3.5 py-1.5 text-sm font-medium rounded-lg border transition-all duration-150 ${
            currentType === f.value
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-200 dark:shadow-indigo-900/30'
              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
