// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  // 路由规则配置
  app: {
    head: {
      title: '博客',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '基于 Nuxt 3 构建的静态博客' }
      ]
    }
  },
  
  // SSG 预渲染配置
  nitro: {
    prerender: {
      // 自动爬取所有链接
      crawlLinks: true,
      // 初始路由（首页会包含所有文章链接）
      routes: ['/'],
      // 失败时继续执行
      failOnError: false,
      // 并发数
      concurrency: 5
    }
  },
  
  // 开发工具配置
  devServer: {
    port: 3000
  },
  
  // 运行时配置
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'
    }
  },
  
  // Vite 配置 - CSS Module
  vite: {
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
        generateScopedName: '[local]_[hash:base64:5]'
      }
    }
  }
})
