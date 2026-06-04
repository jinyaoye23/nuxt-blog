/**
 * SSG 构建时使用的服务端渲染 composable
 * 用于在构建时获取所有文章并生成静态页面
 */

export const useSSG = () => {
  const config = useRuntimeConfig()
  
  /**
   * 获取所有文章的 slug（用于生成静态路由）
   */
  const getAllArticleSlugs = async (): Promise<string[]> => {
    try {
      // 第一页获取
      const firstPage = await $fetch(`${config.public.apiBase}/articles?page=1&limit=100`)
      
      let allArticles = firstPage.data || []
      let currentPage = 1
      const totalPages = firstPage.pagination?.pages || 1
      
      // 如果有更多页，继续获取
      while (currentPage < totalPages) {
        currentPage++
        const nextPage = await $fetch(`${config.public.apiBase}/articles?page=${currentPage}&limit=100`)
        allArticles = [...allArticles, ...(nextPage.data || [])]
      }
      
      // 提取所有文章的 slug 或 id
      return allArticles.map((article: any) => article.slug || article.id)
    } catch (error) {
      console.error('Failed to fetch article slugs:', error)
      return []
    }
  }
  
  /**
   * 获取单篇文章详情（用于预渲染）
   */
  const getArticleDetail = async (slugOrId: string | number) => {
    try {
      const response = await $fetch(`${config.public.apiBase}/articles/${slugOrId}`)
      return response.data || null
    } catch (error) {
      console.error(`Failed to fetch article ${slugOrId}:`, error)
      return null
    }
  }
  
  return {
    getAllArticleSlugs,
    getArticleDetail
  }
}
