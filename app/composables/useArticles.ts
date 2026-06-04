export const useArticles = () => {
  const { fetchApi } = useApi()
  
  // 获取文章列表
  const getArticles = async (params: {
    page?: number
    limit?: number
    category?: number
    tag?: number
    keyword?: string
    sortBy?: string
  } = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.page) queryParams.append('page', params.page.toString())
    if (params.limit) queryParams.append('limit', params.limit.toString())
    if (params.category) queryParams.append('category', params.category.toString())
    if (params.tag) queryParams.append('tag', params.tag.toString())
    if (params.keyword) queryParams.append('keyword', params.keyword)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    
    const queryString = queryParams.toString()
    const endpoint = `/articles${queryString ? '?' + queryString : ''}`
    
    return await fetchApi(endpoint)
  }
  
  // 获取文章详情
  const getArticleById = async (id: number | string) => {
    return await fetchApi(`/articles/${id}`)
  }
  
  // 通过 slug 获取文章（如果后端支持）
  const getArticleBySlug = async (slug: string) => {
    return await fetchApi(`/articles/${slug}`)
  }
  
  return {
    getArticles,
    getArticleById,
    getArticleBySlug
  }
}
