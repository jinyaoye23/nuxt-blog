// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean
  message: string
  data?: T
  pagination?: PaginationInfo
  error?: string
}

// 分页信息
export interface PaginationInfo {
  total: number
  page: number
  limit: number
  pages: number
}

// 文章类型
export interface Article {
  id: number
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage?: string
  status: 'draft' | 'published'
  viewCount: number
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
  publishedAt: string
  author: User
  category?: Category
  tags: Tag[]
}

// 用户类型
export interface User {
  id: number
  username: string
  avatar?: string
  bio?: string
}

// 分类类型
export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  articleCount?: number
  createdAt: string
}

// 标签类型
export interface Tag {
  id: number
  name: string
  slug: string
  articleCount?: number
  createdAt: string
}

// 评论类型
export interface Comment {
  id: number
  content: string
  parentId?: number
  createdAt: string
  user: User
  replies?: Comment[]
}
