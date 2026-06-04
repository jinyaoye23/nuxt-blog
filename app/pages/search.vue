<template>
  <div :class="$style.home">
    <header :class="$style.header">
      <h1>搜索结果</h1>
      <div :class="$style.searchBox">
        <input 
          v-model="searchKeyword"
          type="text" 
          placeholder="搜索文章..."
          @keyup.enter="handleSearch"
        />
        <button @click="handleSearch">搜索</button>
      </div>
    </header>
    
    <!-- 加载状态 -->
    <div v-if="loading" :class="$style.loading">加载中...</div>
    
    <!-- 错误提示 -->
    <div v-else-if="error" :class="$style.error">{{ error }}</div>
    
    <!-- 无结果 -->
    <div v-else-if="articles.length === 0 && !loading" :class="$style.noResults">
      <p>没有找到相关文章</p>
      <NuxtLink to="/">返回首页</NuxtLink>
    </div>
    
    <!-- 文章列表 -->
    <div v-else :class="$style.articleList">
      <NuxtLink 
        v-for="article in displayedArticles" 
        :key="article.id"
        :to="`/articles/${article.id}`"
        :class="$style.articleCard"
      >
        <img 
          v-if="article.coverImage" 
          :src="article.coverImage" 
          :alt="article.title"
          :class="$style.coverImage"
        />
        <h2>{{ article.title }}</h2>
        <p :class="$style.excerpt">{{ article.excerpt }}</p>
        <div :class="$style.meta">
          <span :class="$style.author">{{ article.author?.username || '未知作者' }}</span>
          <span :class="$style.date">{{ formatDate(article.publishedAt) }}</span>
          <span :class="$style.views">👁 {{ article.viewCount || 0 }}</span>
        </div>
        <div :class="$style.tags">
          <span 
            v-for="tag in article.tags" 
            :key="tag.id"
            :class="$style.tag"
          >
            #{{ tag.name }}
          </span>
        </div>
      </NuxtLink>

      <div v-if="pagination && pagination.pages > 1" :class="$style.pagination">
        <button 
          @click="loadPage(pagination.page - 1)"
          :disabled="pagination.page <= 1"
        >
          上一页
        </button>
        <span>{{ pagination.page }} / {{ pagination.pages }}</span>
        <button 
          @click="loadPage(pagination.page + 1)"
          :disabled="pagination.page >= pagination.pages"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { getArticles } = useArticles()

// SEO
useHead({
  title: '搜索结果',
  meta: [
    { name: 'description', content: '搜索博客文章' }
  ]
})

const allArticles = ref<any[]>([])
const articles = ref<any[]>([])
const displayedArticles = ref<any[]>([])
const pagination = ref<any>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const searchKeyword = ref('')

// 当前页码
const currentPage = ref(1)
const pageSize = 10

// 搜索并过滤文章
const performSearch = async () => {
  const keyword = (route.query.keyword as string) || ''
  searchKeyword.value = keyword
  
  if (!keyword.trim()) {
    articles.value = []
    loading.value = false
    return
  }
  
  loading.value = true
  error.value = null
  
  try {
    // 获取所有文章进行客户端搜索
    const { data, error: err } = await getArticles({
      limit: 1000,
      sortBy: '-publishedAt'
    })
    
    if (err) {
      error.value = err
    } else {
      allArticles.value = data || []
      
      // 客户端搜索：根据关键词过滤
      const keyword_lower = keyword.toLowerCase()
      const filtered = allArticles.value.filter((article: any) => {
        return (
          article.title?.toLowerCase().includes(keyword_lower) ||
          article.excerpt?.toLowerCase().includes(keyword_lower) ||
          article.content?.toLowerCase().includes(keyword_lower)
        )
      })
      
      articles.value = filtered
      updateDisplayedArticles()
    }
  } catch (err: any) {
    error.value = err.message || '搜索失败'
  } finally {
    loading.value = false
  }
}

// 更新显示的文章（客户端分页）
const updateDisplayedArticles = () => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  
  displayedArticles.value = articles.value.slice(start, end)
  
  // 更新分页信息
  pagination.value = {
    page: currentPage.value,
    pages: Math.ceil(articles.value.length / pageSize),
    total: articles.value.length
  }
}

// 切换页面
const loadPage = (page: number) => {
  const totalPages = Math.ceil(articles.value.length / pageSize)
  
  if (page >= 1 && page <= totalPages) {
    currentPage.value = page
    updateDisplayedArticles()
    window.scrollTo(0, 0)
  }
}

// 搜索
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    navigateTo(`/search?keyword=${encodeURIComponent(searchKeyword.value)}`)
  }
}

// 格式化日期
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// 监听路由变化，重新搜索
watch(() => route.query.keyword, () => {
  currentPage.value = 1
  performSearch()
})

// SSG: 构建时执行搜索
await performSearch()

definePageMeta({
  layout: 'default'
})
</script>

<style module lang="less">
@import url('~/assets/styles/home.module.less');
</style>
