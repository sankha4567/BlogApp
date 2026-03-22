export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  bio: string | null
  profile_picture_url: string | null
  role: 'user' | 'admin'
  created_at: string
  updated_at: string
}

export interface Post {
  id: string
  user_id: string
  title: string
  description: string
  content: string
  image_url: string | null
  tags: string[]
  like_count: number
  comment_count: number
  created_at: string
  updated_at: string
  deleted_at: string | null
  author?: User
  is_liked?: boolean
}

export interface Comment {
  id: string
  post_id: string
  user_id: string
  parent_comment_id: string | null
  content: string
  created_at: string
  updated_at: string
  deleted_at: string | null
  author?: User
  replies?: Comment[]
}

export interface Like {
  id: string
  user_id: string
  post_id: string
  created_at: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    totalPages: number
    hasNextPage: boolean
    total: number
  }
}
