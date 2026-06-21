'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useTranslation } from '@/hooks/useTranslation'
import { useUser } from '@/hooks/useUser'

interface Props { postId: string }

export function AnswerForm({ postId }: Props) {
  const { t } = useTranslation()
  const { user } = useUser()
  const supabase = createClient()
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!user) {
    return (
      <div className="border border-gray-200/70 dark:border-gray-700/40 rounded-xl p-5 bg-gray-50/50 dark:bg-gray-800/20">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t('answer.loginToAnswer')}</p>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!content.trim()) { setError(t('validation.answerRequired')); return }
    if (content.trim().length < 5) { setError(t('validation.answerMin')); return }

    setSubmitting(true)
    const { error: submitError } = await supabase.from('answers').insert({
      post_id: postId, user_id: user.id, content: content.trim(),
    })
    setSubmitting(false)

    if (submitError) { setError(t('common.error')); return }
    setContent('')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={t('answer.writeAnswer')}
        rows={3}
        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white/80 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y transition-shadow duration-150"
      />
      {error && <p className="text-sm text-rose-600 dark:text-rose-400 animate-fade-in">{error}</p>}
      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {submitting ? t('common.saving') : t('answer.submit')}
      </button>
    </form>
  )
}
