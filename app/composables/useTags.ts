export const useTags = () => {
  const { fetchApi } = useApi()
  
  const getTags = async () => {
    return await fetchApi('/tags')
  }
  
  return {
    getTags
  }
}
