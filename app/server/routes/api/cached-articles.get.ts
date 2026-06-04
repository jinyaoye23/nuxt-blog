/**
 * 缓存文章数据接口
 * 在 SSG 构建时获取并缓存文章列表，用于生成静态页面
 */

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase
  
  // 设置响应头
  setResponseHeader(event, 'Content-Type', 'application/json')
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')
  
  try {
    // 从后端 API 获取所有文章
    const firstPage = await $fetch(`${apiBase}/articles?page=1&limit=100`)
    let allArticles = firstPage.data || []
    let currentPage = 1
    const totalPages = firstPage.pagination?.pages || 1
    
    // 获取所有页面
    while (currentPage < totalPages) {
      currentPage++
      const nextPage = await $fetch(`${apiBase}/articles?page=${currentPage}&limit=100`)
      allArticles = [...allArticles, ...(nextPage.data || [])]
    }
    
    return {
      success: true,
      data: allArticles,
      total: allArticles.length,
      cachedAt: new Date().toISOString()
    }
  } catch (error) {
    console.error('Failed to fetch articles:', error)
    
    return {
      success: false,
      data: [],
      error: 'Failed to fetch articles'
    }
  }
})
