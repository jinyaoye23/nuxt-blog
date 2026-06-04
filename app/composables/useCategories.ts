export const useCategories = () => {
  const { fetchApi } = useApi()
  
  const getCategories = async () => {
    return await fetchApi('/categories')
  }
  
  return {
    getCategories
  }
}
