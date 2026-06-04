<template>
  <div :class="$style.home">
    <header :class="$style.header">
      <h1>博客文章</h1>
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

    <div v-if="loading" :class="$style.loading">加载中...</div>

    <div v-else-if="error" :class="$style.error">{{ error }}</div>

    <div v-else :class="$style.articleList">
      <!-- 使用 NuxtLink 确保 crawler 能发现链接 -->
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
const { getArticles } = useArticles()

// SEO 优化
useHead({
  title: '博客文章',
  meta: [
    { name: 'description', content: '最新文章列表' },
    { property: 'og:title', content: '博客文章' },
    { property: 'og:description', content: '最新文章列表' }
  ]
})

const allArticles = ref<any[]>([])
const displayedArticles = ref<any[]>([])
const pagination = ref<any>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const searchKeyword = ref('')

// 当前页码
const currentPage = ref(1)
const pageSize = 10

// 加载文章（客户端分页）
const loadArticles = async () => {
  loading.value = true
  error.value = null
  
  try {
    // 获取所有文章（不分页）
    const { data, error: err } = await getArticles({
      limit: 1000, // 获取尽可能多的文章
      sortBy: '-publishedAt'
    })
    
    if (err) {
      error.value = err
    } else {
      allArticles.value = data || []
      updateDisplayedArticles()
    }
  } catch (err: any) {
    error.value = err.message || '加载失败'
  } finally {
    loading.value = false
  }
}

// 更新显示的文章（客户端分页）
const updateDisplayedArticles = () => {
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  
  displayedArticles.value = allArticles.value.slice(start, end)
  
  // 更新分页信息
  pagination.value = {
    page: currentPage.value,
    pages: Math.ceil(allArticles.value.length / pageSize),
    total: allArticles.value.length
  }
}

// 切换页面
const loadPage = (page: number) => {
  const totalPages = Math.ceil(allArticles.value.length / pageSize)
  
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

// 服务端渲染时获取数据（SSG）
await loadArticles()

definePageMeta({
  layout: 'default'
})
</script>

<style module lang="less">
@import url('../assets/home.module.less');
</style>
