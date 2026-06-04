export const useApi = () => {
  const config = useRuntimeConfig()
  
  const fetchApi = async (endpoint: string, options: any = {}) => {
    const url = `${config.public.apiBase}${endpoint}`
    
    try {
      const response: any = await $fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      })
      
      return {
        data: response.data || null,
        pagination: response.pagination || null,
        error: null
      }
    } catch (err: any) {
      console.error('API Error:', err)
      return {
        data: null,
        pagination: null,
        error: err.message || '请求失败'
      }
    }
  }
  
  return {
    fetchApi
  }
}
