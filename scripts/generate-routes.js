/**
 * SSG 路由生成脚本
 * 运行此脚本获取所有文章 ID，然后手动添加到 nuxt.config.ts
 */

const API_BASE = process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'

async function generateRoutes() {
  try {
    console.log('🔍 开始获取文章列表...')
    
    // 获取第一页数据
    const response = await fetch(`${API_BASE}/articles?page=1&limit=100`)
    const firstPage = await response.json()
    
    let allArticles = firstPage?.data || []
    let currentPage = 1
    const totalPages = firstPage?.pagination?.pages || 1
    
    console.log(`📊 共 ${totalPages} 页文章`)
    
    // 获取所有页面的文章
    while (currentPage < totalPages) {
      currentPage++
      const response = await fetch(`${API_BASE}/articles?page=${currentPage}&limit=100`)
      const nextPage = await response.json()
      allArticles = [...allArticles, ...(nextPage?.data || [])]
      console.log(`📄 已获取第 ${currentPage}/${totalPages} 页，当前累计 ${allArticles.length} 篇`)
    }
    
    console.log(`📝 共获取 ${allArticles.length} 篇文章`)
    
    // 生成路由配置
    const routes = allArticles.map(article => `/articles/${article.id}`)
    
    console.log('\n📋 将以下配置复制到 nuxt.config.ts 的 nitro.prerender.routes 数组中：\n')
    console.log(JSON.stringify(routes, null, 2))
    
    return routes
  } catch (error) {
    console.error('❌ 获取文章列表失败:', error.message)
  }
}

// 执行
generateRoutes()
