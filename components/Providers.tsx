'use client'

import { type ReactNode } from 'react'
import { LanguageProvider } from '@/providers/LanguageProvider'
import { AuthProvider } from '@/providers/AuthProvider'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </LanguageProvider>
  )
}
