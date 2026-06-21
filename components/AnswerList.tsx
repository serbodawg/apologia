'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useTranslation } from '@/hooks/useTranslation'
import { UserBadge } from './UserBadge'
import { Loading } from './Loading'
import type { Answer } from '@/types'

interface Props {
  postId: string
}

export function AnswerList({ postId }: Props) {
  const { t, locale } = useTranslation()
  const [answers, setAnswers] = useState<Answer[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchAnswers = async () => {
      const { data } = await supabase
        .from('answers')
        .select('*, author:users_profile(email, role)')
        .eq('post_id', postId)
        .order('created_at', { ascending: true })

      if (data) setAnswers(data as unknown as Answer[])
      setLoading(false)
    }

    fetchAnswers()

    const channel = supabase
      .channel('answers-realtime')
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'answers', filter: `post_id=eq.${postId}` },
        (payload) => {
          const newAnswer = payload.new as Record<string, unknown>
          const fetchNewAuthor = async () => {
            const { data: author } = await supabase
              .from('users_profile')
              .select('email, role')
              .eq('id', newAnswer.user_id as string)
              .single()

            const answer: Answer = {
              id: newAnswer.id as string,
              post_id: newAnswer.post_id as string,
              user_id: newAnswer.user_id as string,
              content: newAnswer.content as string,
              created_at: newAnswer.created_at as string,
              author: author ? { email: author.email, role: author.role } : undefined,
            }
            setAnswers((prev) => prev.some((a) => a.id === answer.id) ? prev : [...prev, answer])
          }
          fetchNewAuthor()
        }
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [postId])

  if (loading) return <Loading count={2} />

  if (answers.length === 0) {
    return (
      <div className="text-center py-12 animate-fade-in">
        <svg className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
        <p className="text-gray-500 dark:text-gray-400">{t('answer.noAnswers')} {t('answer.beFirst')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {answers.map((answer, i) => {
        const date = new Date(answer.created_at).toLocaleDateString(
          locale === 'ar' ? 'ar-SA' : locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-US',
          { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
        )

        return (
          <div
            key={answer.id}
            className="border border-gray-200/70 dark:border-gray-700/40 rounded-xl p-5 bg-white/50 dark:bg-gray-800/20 backdrop-blur-sm animate-fade-in-up"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-2 mb-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="inline-flex items-center gap-1">
                {t('post.by')} {answer.author?.email}
                {answer.author?.role && <UserBadge role={answer.author.role} />}
              </span>
              <span aria-hidden="true">&middot;</span>
              <span>{t('answer.postedAt')} {date}</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {answer.content}
            </p>
          </div>
        )
      })}
    </div>
  )
}
