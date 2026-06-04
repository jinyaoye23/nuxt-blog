# SSG 路由生成修复方案

##  问题原因

之前的 Nitro 插件使用 `nitroApp.hooks.callHook('prerender:route', { route })` **并不会真正触发页面预渲染**。这个 hook 只是通知其他插件有路由需要预渲染，但不会实际执行。

## ✅ 解决方案

### 正确的方式：直接修改 `nitroApp.options.prerender.routes`

```typescript
// app/server/plugins/ssg-routes.ts
export default defineNitroPlugin(async (nitroApp) => {
  if (!import.meta.prerender) return
  
  // 获取所有文章
  const articles = await fetchAllArticles()
  
  // 直接添加到 routes 数组
  for (const article of articles) {
    nitroApp.options.prerender.routes.push(`/articles/${article.id}`)
  }
})
```

## 📋 关键代码

### 1. Nitro 插件 (`app/server/plugins/ssg-routes.ts`)

```typescript
export default defineNitroPlugin(async (nitroApp) => {
  if (!import.meta.prerender) return
  
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase
  
  try {
    console.log('🔍 SSG: 开始获取文章列表...')
    
    // 获取第一页数据
    const firstPage: any = await $fetch(`${apiBase}/articles?page=1&limit=100`)
    let allArticles: any[] = firstPage?.data || []
    let currentPage = 1
    const totalPages = firstPage?.pagination?.pages || 1
    
    console.log(`📊 SSG: 共 ${totalPages} 页文章`)
    
    // 获取所有页面的文章
    while (currentPage < totalPages) {
      currentPage++
      try {
        const nextPage: any = await $fetch(`${apiBase}/articles?page=${currentPage}&limit=100`)
        allArticles = [...allArticles, ...(nextPage?.data || [])]
        console.log(`📄 SSG: 已获取第 ${currentPage}/${totalPages} 页，当前累计 ${allArticles.length} 篇`)
      } catch (err: any) {
        console.error(` SSG: 获取第 ${currentPage} 页失败:`, err.message)
      }
    }
    
    console.log(`📝 SSG: 共获取 ${allArticles.length} 篇文章`)
    
    // 将文章路由添加到预渲染配置中
    if (nitroApp.options.prerender) {
      for (const article of allArticles) {
        const route = `/articles/${article.id}`
        
        // 直接添加到 routes 数组
        nitroApp.options.prerender.routes.push(route)
        
        console.log(`✅ SSG: 添加路由 ${route}`)
      }
      
      console.log('✨ SSG: 所有文章路由已添加到预渲染队列')
    } else {
      console.warn('⚠️ SSG: 未找到 prerender 配置')
    }
  } catch (error: any) {
    console.error('❌ SSG: 获取文章列表失败:', error.message)
  }
})
```

### 2. Nuxt 配置 (`nuxt.config.ts`)

```typescript
export default defineNuxtConfig({
  nitro: {
    prerender: {
      crawlLinks: true,      // 自动爬取链接
      routes: ['/'],         // 初始路由
      failOnError: false,    // 失败时继续
      concurrency: 5         // 并发数
    }
  }
})
```

## 🚀 测试步骤

### Step 1: 确保 API 可访问

```bash
# 检查 .env 配置
cat .env

# 应该看到
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
# 或生产环境地址
```

### Step 2: 清理并重新构建

```bash
# 清理旧的构建文件
rm -rf .output node_modules/.vite

# 执行静态站点生成
npm run generate
```

### Step 3: 查看构建输出

应该看到类似以下日志：

```
🔍 SSG: 开始获取文章列表...
 SSG: 共 5 页文章
📄 SSG: 已获取第 2/5 页，当前累计 200 篇
📄 SSG: 已获取第 3/5 页，当前累计 300 篇
📄 SSG: 已获取第 4/5 页，当前累计 400 篇
📄 SSG: 已获取第 5/5 页，当前累计 500 篇
📝 SSG: 共获取 500 篇文章
✅ SSG: 添加路由 /articles/1
✅ SSG: 添加路由 /articles/2
✅ SSG: 添加路由 /articles/3
...
✨ SSG: 所有文章路由已添加到预渲染队列

Prerendering 503 initial routes with crawler
─ / (28ms)
├─ /search (13ms)
├─ /articles/1 (45ms)
├─ /articles/2 (42ms)
├─ /articles/3 (38ms)
...
```

### Step 4: 验证生成的文件

```bash
# 查看生成的目录结构
ls -la .output/public/articles/

# 应该看到每个文章 ID 对应一个目录
1/
2/
3/
...
```

## 🐛 故障排查

### 问题 1: 仍然没有生成文章详情页面

**可能原因：**
- Nitro 插件执行时机不对
- API 返回数据格式不正确

**调试方法：**

1. 在 `app/server/plugins/ssg-routes.ts` 中添加更详细的日志：

```typescript
console.log('🔍 当前模式:', import.meta.prerender ? '预渲染' : '非预渲染')
console.log(' API 响应:', firstPage)
console.log('📝 文章数量:', allArticles.length)
console.log('️ 预渲染路由:', nitroApp.options.prerender?.routes)
```

2. 检查 API 返回格式：

```bash
curl http://localhost:3000/api/articles?page=1&limit=10
```

应该返回：
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "pages": 5
  }
}
```

### 问题 2: API 连接失败

**解决方案：**
```bash
# 1. 确认 API 服务正在运行
# 2. 检查 .env 配置
cat .env

# 3. 测试连接
curl $NUXT_PUBLIC_API_BASE_URL/articles?page=1
```

### 问题 3: TypeScript 编译错误

**解决方案：**
确保所有 `$fetch` 调用都有类型标注 `: any`，避免类型推断错误。

## 💡 核心要点

| 要点 | 说明 |
|------|------|
| **不要使用 hook** | `callHook('prerender:route')` 不会触发预渲染 |
| **直接修改配置** | 使用 `nitroApp.options.prerender.routes.push()` |
| **类型标注** | API 返回值用 `any` 标注避免 TS 错误 |
| **错误处理** | 用 try-catch 包裹每页请求 |
| **详细日志** | 每步都输出日志便于调试 |

---

**现在可以测试构建了！** 🚀

```bash
npm run generate
```
