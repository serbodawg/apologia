'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslation } from '@/hooks/useTranslation'
import { useUser } from '@/hooks/useUser'
import { LanguageSwitcher } from './LanguageSwitcher'
import { UserBadge } from './UserBadge'
import { logout } from '@/app/auth/login/actions'

export function Header() {
  const { t, dir } = useTranslation()
  const { user, profile } = useUser()
  const pathname = usePathname()

  const navLinks = [
    { href: '/', label: t('nav.home') },
    ...(user ? [{ href: '/create', label: t('nav.create') }] : []),
    ...(user ? [{ href: '/profile', label: t('nav.profile') }] : []),
    ...(user && profile?.role === 'admin'
      ? [{ href: '/admin', label: t('nav.admin') }]
      : []),
  ]

  const isActive = (href: string) => pathname === href

  return (
    <header className="border-b border-gray-200/70 dark:border-gray-700/40 bg-white/70 dark:bg-gray-900/70 backdrop-blur-lg sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between" dir={dir}>
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-amber-500 dark:from-indigo-400 dark:to-amber-400 bg-clip-text text-transparent"
          >
            {t('app.name')}
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  isActive(link.href)
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
                {user.email}
                {profile?.role && <UserBadge role={profile.role} />}
              </span>
              <form action={logout}>
                <button
                  type="submit"
                  className="text-sm text-gray-500 dark:text-gray-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                >
                  {t('nav.logout')}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className={`text-sm px-3 py-1.5 rounded-lg transition-colors ${
                  isActive('/auth/login')
                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
                }`}
              >
                {t('nav.login')}
              </Link>
              <Link
                href="/auth/signup"
                className="text-sm px-3 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {t('nav.signup')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
