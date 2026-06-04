<template>
  <div :class="$style.articleDetail">
    <div v-if="loading" :class="$style.loading">加载中...</div>
    <div v-else-if="error" :class="$style.error">{{ error }}</div>
    <article v-else-if="article" :class="$style.article">
      <button @click="goBack" :class="$style.backButton">← 返回</button>
      <header>
        <h1>{{ article.title }}</h1>
        
        <div :class="$style.meta">
          <div :class="$style.authorInfo">
            <img 
              v-if="article.author?.avatar" 
              :src="article.author.avatar" 
              :alt="article.author.username"
              :class="$style.avatar"
            />
            <span>{{ article.author?.username || '未知作者' }}</span>
          </div>
          <time>{{ formatDate(article.publishedAt) }}</time>
          <span :class="$style.views">👁 {{ article.viewCount || 0 }}</span>
        </div>
        
        <div :class="$style.categoryTags">
          <span v-if="article.category" :class="$style.category">
            {{ article.category.name }}
          </span>
          <span 
            v-for="tag in article.tags" 
            :key="tag.id"
            :class="$style.tag"
          >
            #{{ tag.name }}
          </span>
        </div>
      </header>
      
      <img 
        v-if="article.coverImage" 
        :src="article.coverImage" 
        :alt="article.title"
        :class="$style.coverImage"
      />
      
      <div 
        :class="$style.content"
        v-html="article.contentHtml"
      ></div>
      
      <!-- SEO Meta -->
      <div v-if="seoMeta" style="display: none;">
        <title>{{ seoMeta.title }}</title>
        <meta name="description" :content="seoMeta.description">
        <meta property="og:title" :content="seoMeta.title">
        <meta property="og:description" :content="seoMeta.description">
        <meta property="og:image" :content="seoMeta.image">
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import MarkdownIt from 'markdown-it'
const md = new MarkdownIt({ html: true, linkify: true, typographer: true })

const route = useRoute()
const { getArticleById } = useArticles()

const article = ref<any>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const seoMeta = ref<any>(null)

// 加载文章详情
const loadArticle = async () => {
  loading.value = true
  error.value = null
  
  const articleId = route.params.slug as string
  
  console.log('📝 [文章详情] 开始加载文章, ID:', articleId)
  console.log('🔗 [文章详情] API 路径:', `/articles/${articleId}`)
  
  try {
    const { data, error: err } = await getArticleById(articleId)
    
    console.log('📦 [文章详情] API 返回数据:', data)
    console.log('❌ [文章详情] API 错误:', err)
    
    if (err || !data) {
      error.value = err || '文章不存在'
      console.error('❌ [文章详情] 加载失败:', error.value)
      // 设置 404 状态
      throw createError({ statusCode: 404, statusMessage: 'Page Not Found' })
    }
    
    // 渲染 Markdown 为 HTML（SSG 阶段也会执行）
    const raw = data.content || data.body || ''
    const contentHtml = md.render(raw)

    article.value = {
      ...data,
      contentHtml
    }
    
    console.log('✅ [文章详情] 文章加载成功:', data.title)
    
    // 设置 SEO 信息
    seoMeta.value = {
      title: `${data.title} - 博客`,
      description: data.excerpt || data.title,
      image: data.coverImage || ''
    }
    
    useHead({
      title: seoMeta.value.title,
      meta: [
        { name: 'description', content: seoMeta.value.description },
        { property: 'og:title', content: seoMeta.value.title },
        { property: 'og:description', content: seoMeta.value.description },
        { property: 'og:image', content: seoMeta.value.image },
        { property: 'article:published_time', content: data.publishedAt },
        { property: 'article:author', content: data.author?.username }
      ]
    })
  } catch (err: any) {
    console.error('❌ [文章详情] 加载异常:', err)
    error.value = err.message || '加载失败'
  } finally {
    loading.value = false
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

// SSG: 构建时获取数据（开发模式下也会执行）
const goBack = () => {
  if (process.client) {
    if (window.history.length > 1) window.history.back()
    else navigateTo('/')
  } else {
    navigateTo('/')
  }
}

await loadArticle()

definePageMeta({
  layout: 'default'
})
</script>

<style module lang="less">
@import url('../../assets/article.module.less');
</style>
