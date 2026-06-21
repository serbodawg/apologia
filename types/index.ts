export type Role = 'user' | 'verified' | 'admin'

export type PostType = 'pro' | 'contra' | 'question'

export interface UserProfile {
  id: string
  email: string
  role: Role
  created_at: string
}

export interface Post {
  id: string
  title: string
  content: string
  type: PostType
  user_id: string
  created_at: string
  author?: Pick<UserProfile, 'email' | 'role'>
}

export interface Answer {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  author?: Pick<UserProfile, 'email' | 'role'>
}

export interface PaginationData {
  page: number
  perPage: number
  total: number
  totalPages: number
}
