/**
 * Nitro 服务器插件 - SSG 路由生成
 * 在构建时动态获取所有文章并添加到预渲染队列
 */

export default defineNitroPlugin((nitroApp) => {
  // 仅在预渲染模式下执行
  if (!import.meta.prerender) {
    return
  }
  
  // 使用配置优先级：环境变量 -> nitroApp.options.runtimeConfig -> 默认值
  const apiBase = process.env.NUXT_PUBLIC_API_BASE_URL || nitroApp.options?.runtimeConfig?.public?.apiBase || 'http://localhost:3000/api'
  
  console.log('🔍 SSG: API 地址:', apiBase)
  
  // 监听 prerender:routes hook
  nitroApp.hooks.hook('prerender:routes', async ({ routes }) => {
    try {
      console.log('🔍 SSG: 开始获取文章列表...')
      
      // 多策略尝试获取文章列表（兼容不同后端接口）
      let firstPage: any = null
      const candidates = [
        `${apiBase}/articles?page=1&limit=100`,
        `${apiBase}/articles?page=1&limit=1000`,
        `${apiBase}/articles?limit=1000&sortBy=-publishedAt`,
        `${apiBase}/articles`
      ]

      for (const url of candidates) {
        try {
          console.log('🔎 尝试 API:', url)
          const res = await fetch(url)
          // 跳过非 2xx 响应
          if (!res.ok) {
            console.warn('⚠️ 非 2xx 响应:', res.status, url)
            continue
          }
          const json = await res.json()
          // 支持 { data: [], pagination: {} } 或直接返回数组
          if (json && (Array.isArray(json) || json.data)) {
            firstPage = json
            break
          }
        } catch (e: any) {
          console.warn('⚠️ 请求失败:', e.message)
        }
      }

      if (!firstPage) {
        console.warn('❗ 未能从任一候选接口获取文章列表，跳过添加路由')
        return
      }

      // 处理返回格式
      let allArticles = firstPage?.data || (Array.isArray(firstPage) ? firstPage : [])
      let currentPage = 1
      const totalPages = firstPage?.pagination?.pages || 1

      console.log(`📊 SSG: 共 ${totalPages} 页文章`)    

      // 如果后端返回了 pagination，继续按页拉取
      if (firstPage?.pagination) {
        while (currentPage < totalPages) {
          currentPage++
          try {
            const nextPageResponse = await fetch(`${apiBase}/articles?page=${currentPage}&limit=100`)
            if (!nextPageResponse.ok) {
              console.warn('⚠️ 非 2xx 响应（分页）:', nextPageResponse.status)
              continue
            }
            const nextPage = await nextPageResponse.json()
            allArticles = [...allArticles, ...(nextPage?.data || [])]
            console.log(`📄 SSG: 已获取第 ${currentPage}/${totalPages} 页，当前累计 ${allArticles.length} 篇`)
          } catch (err: any) {
            console.error(`❌ SSG: 获取第 ${currentPage} 页失败:`, err.message)
          }
        }
      }
      
      console.log(`SSG: 共获取 ${allArticles.length} 篇文章`)
      
      // 将文章路由添加到预渲染集合中（同时按 id 与 slug 添加，兼容不同链接策略）
      for (const article of allArticles) {
        const id = (article?.id ?? article?._id)?.toString?.() || ''
        if (!id) continue
        const routeById = `/articles/${id}`
        routes.add(routeById)
        console.log(`✅ SSG: 添加路由 ${routeById}`)

        if (article.slug) {
          const routeBySlug = `/articles/${article.slug}`
          if (routeBySlug !== routeById) {
            routes.add(routeBySlug)
            console.log(`✅ SSG: 添加路由 ${routeBySlug}`)
          }
        }
      }
      
      console.log('✨ SSG: 所有文章路由已添加到预渲染队列')
    } catch (error: any) {
      console.error('❌ SSG: 获取文章列表失败:', error.message)
      console.error(' SSG: 错误详情:', error)
    }
  })
})
