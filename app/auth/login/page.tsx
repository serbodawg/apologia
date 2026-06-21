'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTranslation } from '@/hooks/useTranslation'
import { useUser } from '@/hooks/useUser'
import { login } from './actions'

export default function LoginPage() {
  const { t } = useTranslation()
  const { user, loading: authLoading } = useUser()
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { if (!authLoading && user) router.push('/') }, [authLoading, user, router])

  if (authLoading || user) {
    return <p className="text-sm text-gray-500 dark:text-gray-400">{t('common.loading')}</p>
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) { setError(t('validation.emailRequired')); return }
    if (!password) { setError(t('validation.passwordRequired')); return }

    setSubmitting(true)
    const form = new FormData()
    form.set('email', email.trim())
    form.set('password', password)
    const result = await login(form)
    setSubmitting(false)

    if (result?.error) {
      setError(result.error === 'auth.loginError' ? t('auth.loginError') : t('common.error'))
    }
  }

  return (
    <div className="max-w-md mx-auto mt-8">
      <div className="border border-gray-200/70 dark:border-gray-700/40 rounded-xl p-6 bg-white/80 dark:bg-gray-800/40 backdrop-blur-sm">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">{t('auth.loginTitle')}</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auth.email')}</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white/80 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('auth.password')}</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white/80 dark:bg-gray-800/50 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow" />
          </div>
          {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          <button type="submit" disabled={submitting}
            className="w-full py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {submitting ? t('common.saving') : t('auth.loginButton')}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
          {t('auth.noAccount')}{' '}
          <Link href="/auth/signup" className="text-indigo-600 dark:text-indigo-400 hover:underline">{t('auth.signupLink')}</Link>
        </p>
      </div>
    </div>
  )
}
