// 声明 Less Module 的类型
declare module '*.module.less' {
  const classes: Record<string, string>
  export default classes
}

// 声明全局类型
declare global {
  const useApi: () => { fetchApi: Function }
  const useArticles: () => {
    getArticles: Function
    getArticleById: Function
    getArticleBySlug: Function
  }
  const useCategories: () => { getCategories: Function }
  const useTags: () => { getTags: Function }
  
  const definePageMeta: (meta: any) => void
  const useRuntimeConfig: () => { public: { apiBase: string } }
  const useHead: (config: any) => void
  const $fetch: any
}

export {}
