'use server'

import { createServerSupabase } from '@/lib/server-client'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const supabase = await createServerSupabase()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email?.trim()) return { error: 'validation.emailRequired' }
  if (!password) return { error: 'validation.passwordRequired' }

  const { error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    console.error('Login error:', error.message)
    return { error: 'auth.loginError' }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signup(formData: FormData) {
  const supabase = await createServerSupabase()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email?.trim()) return { error: 'validation.emailRequired' }
  if (!email.includes('@')) return { error: 'validation.emailInvalid' }
  if (!password) return { error: 'validation.passwordRequired' }
  if (password.length < 6) return { error: 'validation.passwordMin' }

  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
  })

  if (error) {
    if (error.message.includes('already registered')) {
      return { error: 'auth.emailInUse' }
    }
    console.error('Signup error:', JSON.stringify({ message: error.message, status: error.status, code: (error as any)?.code }, null, 2))
    return { error: 'auth.signupError' }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function logout() {
  const supabase = await createServerSupabase()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/')
}
