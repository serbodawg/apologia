'use client'

import { memo } from 'react'
import Link from 'next/link'
import { useTranslation } from '@/hooks/useTranslation'
import { UserBadge } from './UserBadge'
import type { Post } from '@/types'

const typeStyles: Record<string, string> = {
  pro: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 ring-1 ring-emerald-200 dark:ring-emerald-800',
  contra: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300 ring-1 ring-rose-200 dark:ring-rose-800',
  question: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300 ring-1 ring-sky-200 dark:ring-sky-800',
}

export const PostCard = memo(function PostCard({ post, index = 0 }: { post: Post; index?: number }) {
  const { t, locale } = useTranslation()

  const truncated = post.content.length > 200
    ? post.content.slice(0, 200) + '...'
    : post.content

  const date = new Date(post.created_at).toLocaleDateString(
    locale === 'ar' ? 'ar-SA' : locale === 'pl' ? 'pl-PL' : locale === 'ru' ? 'ru-RU' : 'en-US',
    { year: 'numeric', month: 'short', day: 'numeric' }
  )

  return (
    <Link href={`/post/${post.id}`} className="block group">
      <div
        className="border border-gray-200/70 dark:border-gray-700/40 rounded-xl p-5 bg-white/80 dark:bg-gray-800/30 backdrop-blur-sm
                    hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-lg dark:hover:shadow-indigo-900/10
                    hover:bg-white dark:hover:bg-gray-800/60
                    transition-all duration-200 ease-out animate-fade-in-up"
        style={{ animationDelay: `${index * 60}ms` }}
      >
        <div className="flex items-center gap-2 mb-2.5">
          <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full ${typeStyles[post.type] || ''}`}>
            {t(`post.${post.type}`)}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {t('post.by')} {post.author?.email}
            {post.author?.role && <UserBadge role={post.author.role} />}
          </span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1.5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {post.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2.5 leading-relaxed">{truncated}</p>
        <span className="text-xs text-gray-400 dark:text-gray-500">{t('post.createdAt')}: {date}</span>
      </div>
    </Link>
  )
})
