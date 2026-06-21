'use client'

import { Suspense, useEffect, useState, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase-client'
import { useTranslation } from '@/hooks/useTranslation'
import { useUser } from '@/hooks/useUser'
import { PostCard } from '@/components/PostCard'
import { FilterBar } from '@/components/FilterBar'
import { Pagination } from '@/components/Pagination'
import { Loading } from '@/components/Loading'
import type { Post, PaginationData } from '@/types'

const PER_PAGE = 10

function HomeContent() {
  const { t } = useTranslation()
  const { user } = useUser()
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  const typeFromUrl = searchParams.get('type') || 'all'
  const pageFromUrl = parseInt(searchParams.get('page') || '1', 10)

  const [posts, setPosts] = useState<Post[]>([])
  const [pagination, setPagination] = useState<PaginationData>({ page: 1, perPage: PER_PAGE, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [type, setType] = useState(typeFromUrl)
  const mountedRef = useRef(true)

  const fetchPosts = useCallback(async (pageNum: number, typeFilter: string) => {
    setLoading(true)
    setError('')
    try {
      let query = supabase.from('posts').select('*, author:users_profile(email, role)', { count: 'exact' })
      if (typeFilter !== 'all') query = query.eq('type', typeFilter)
      const from = (pageNum - 1) * PER_PAGE
      const { data, count, error: fetchError } = await query.order('created_at', { ascending: false }).range(from, from + PER_PAGE - 1)
      if (fetchError) throw fetchError
      if (mountedRef.current) {
        if (data) setPosts(data as unknown as Post[])
        setPagination({ page: pageNum, perPage: PER_PAGE, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / PER_PAGE) })
      }
    } catch {
      if (mountedRef.current) setError(t('common.error'))
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [supabase, t])

  useEffect(() => { fetchPosts(pageFromUrl, typeFromUrl) }, [pageFromUrl, typeFromUrl, fetchPosts])
  useEffect(() => () => { mountedRef.current = false }, [])

  const handleTypeChange = useCallback((newType: string) => {
    setType(newType)
    const params = new URLSearchParams(searchParams.toString())
    params.set('type', newType); params.set('page', '1')
    router.push(`?${params.toString()}`)
  }, [searchParams, router])

  const handlePageChange = useCallback((newPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(newPage))
    router.push(`?${params.toString()}`)
  }, [searchParams, router])

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-amber-600 dark:from-indigo-950 dark:via-indigo-900 dark:to-amber-950 mb-8 p-8 md:p-12">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 0%, transparent 50%)' }} />
        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{t('app.name')}</h1>
          <p className="text-lg text-indigo-100 md:text-xl max-w-2xl">{t('app.tagline')}</p>
          {!user && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/auth/signup" className="px-5 py-2.5 bg-white text-indigo-700 font-medium rounded-lg hover:bg-indigo-50 transition-colors text-sm">{t('nav.signup')}</Link>
              <Link href="/auth/login" className="px-5 py-2.5 bg-white/20 text-white font-medium rounded-lg hover:bg-white/30 transition-colors text-sm">{t('nav.login')}</Link>
            </div>
          )}
        </div>
      </section>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{t('home.title')}</h2>
        {user && (
          <Link href="/create" className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">{t('nav.create')}</Link>
        )}
      </div>

      <FilterBar currentType={type} onTypeChange={handleTypeChange} />

      {error && !loading ? (
        <div className="text-center py-16 animate-fade-in">
          <svg className="w-12 h-12 mx-auto mb-4 text-rose-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400 mb-4">{error}</p>
          <button onClick={() => fetchPosts(pagination.page, type)} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors">{t('common.submit')}</button>
        </div>
      ) : loading ? (
        <Loading count={3} />
      ) : posts.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400 mb-2">{t('home.noPosts')}</p>
          {user && <Link href="/create" className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">{t('home.createFirst')}</Link>}
        </div>
      ) : (
        <>
          <div className="space-y-3" role="list" aria-label="Posts list">
            {posts.map((post, i) => <PostCard key={post.id} post={post} index={i} />)}
          </div>
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        </>
      )}
    </>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<Loading count={3} />}>
      <HomeContent />
    </Suspense>
  )
}
