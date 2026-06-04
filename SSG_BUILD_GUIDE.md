# SSG 静态站点构建指南

## 📖 概述

本项目已配置为 **SSG（Static Site Generation）**模式，在构建时会：
1. ✅ 自动从 API 获取所有文章列表
2. ✅ 为每篇文章生成静态 HTML 页面
3. ✅ 预渲染首页和搜索页
4. ✅ 优化 SEO Meta 标签

## 🚀 构建流程

### 本地开发

```bash
npm run dev
```

访问 http://localhost:3000 查看效果

### 生产构建

```bash
# 1. 安装依赖
npm install

# 2. 配置生产环境 API
# 修改 .env 文件中的 NUXT_PUBLIC_API_BASE_URL 为实际 API 地址

# 3. 生成静态站点
npm run generate
```

构建完成后，所有静态文件位于 `.output/public` 目录。

## 📊 SSG 工作原理

### 1. 构建时数据获取

项目使用 Nitro 插件在构建时自动执行以下流程：

```typescript
// app/server/plugins/ssg-routes.ts
export default defineNitroPlugin(async (nitroApp) => {
  if (!import.meta.prerender) return
  
  // 获取所有文章
  const articles = await fetchAllArticles()
  
  // 为每篇文章生成路由
  for (const article of articles) {
    nitroApp.hooks.callHook('prerender:route', {
      route: `/articles/${article.slug || article.id}`
    })
  }
})
```

### 2. 客户端分页

为了简化 SSG 构建，项目采用**客户端分页**策略：
- 构建时获取所有文章
- 运行时在浏览器中进行分页
- 减少构建复杂度，提高性能

### 3. 搜索功能

搜索也采用**客户端搜索**：
- 构建时获取所有文章
- 用户在浏览器中搜索时实时过滤
- 无需服务端支持

## ⚙️ 配置说明

### nuxt.config.ts

```typescript
export default defineNuxtConfig({
  nitro: {
    prerender: {
      crawlLinks: true,      // 自动爬取链接
      routes: ['/'],         // 初始路由
      failOnError: false     // 失败时继续
    }
  }
})
```

### 环境变量

`.env` 文件：

```env
# 开发环境
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

# 生产环境（构建前修改）
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

## 📝 构建步骤详解

### Step 1: 准备阶段

```bash
# 确认 Node.js 版本（建议 v18+）
node --version

# 清理旧的构建文件
rm -rf .output node_modules/.vite
```

### Step 2: 配置 API

修改 `.env` 文件，设置正确的生产环境 API 地址：

```env
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

### Step 3: 执行构建

```bash
npm run generate
```

构建过程中会看到类似输出：

```
🔍 SSG: 开始获取文章列表...
📊 SSG: 共 5 页文章
📄 SSG: 已获取第 2/5 页
📄 SSG: 已获取第 3/5 页
📄 SSG: 已获取第 4/5 页
📄 SSG: 已获取第 5/5 页
📝 SSG: 共获取 50 篇文章
✅ SSG: 添加路由 /articles/article-slug-1
✅ SSG: 添加路由 /articles/article-slug-2
...
✨ SSG: 所有文章路由已添加完成
```

### Step 4: 验证构建结果

```bash
# 预览生成的静态文件
npm run preview
```

访问 http://localhost:3000 查看预览

### Step 5: 部署

将 `.output/public` 目录上传到 Nginx 服务器：

```bash
# Linux/Mac
bash deploy/deploy.sh

# Windows
deploy\deploy.bat
```

或手动上传：

```bash
scp -r .output/public/* user@your-server:/var/www/nuxt-blog/
```

## 🔧 高级配置

### 自定义分页大小

修改 `app/pages/index.vue`：

```typescript
const pageSize = 20  // 改为每页 20 条
```

### 限制文章数量

如果文章太多影响性能，可以限制获取的数量：

```typescript
const { data } = await getArticles({
  limit: 100,  // 最多获取 100 篇
  sortBy: '-publishedAt'
})
```

### 排除某些文章

在 Nitro 插件中添加过滤逻辑：

```typescript
// app/server/plugins/ssg-routes.ts
const publishedArticles = allArticles.filter(
  article => article.status === 'published'
)
```

## 🐛 常见问题

### Q1: 构建时提示 "Failed to fetch"？

**A:** 检查：
1. API 服务是否运行
2. `.env` 中的地址是否正确
3. 网络连接是否正常
4. API 是否需要认证

### Q2: 某些文章没有生成？

**A:** 检查：
1. 文章状态是否为"已发布"
2. API 返回的数据是否完整
3. 查看构建日志中的错误信息

### Q3: 构建速度很慢？

**A:** 优化方法：
1. 减少 `limit` 参数值
2. 启用 API 缓存
3. 使用增量静态生成（ISR）

### Q4: 搜索功能不工作？

**A:** 确保：
1. 使用了客户端搜索（当前方案）
2. 浏览器 JavaScript 已启用
3. 关键词输入正确

### Q5: 分页显示不正确？

**A:** 检查：
1. `pageSize` 设置是否正确
2. 文章总数是否大于 0
3. 浏览器控制台是否有错误

## 📊 性能优化建议

### 1. 图片优化

```vue
<img 
  :src="article.coverImage"
  loading="lazy"
  decoding="async"
/>
```

### 2. 资源预加载

```html
<link rel="preload" href="/api/articles" as="fetch">
```

### 3. 缓存策略

在 Nginx 中配置：

```nginx
location ~* \.(css|js)$ {
  expires 7d;
  add_header Cache-Control "public";
}
```

### 4. CDN 加速

将静态资源托管到 CDN，修改 `nuxt.config.ts`：

```typescript
export default defineNuxtConfig({
  app: {
    cdnURL: 'https://cdn.your-domain.com'
  }
})
```

## 🎯 最佳实践

### 1. 定期重新构建

设置定时任务，每天重新构建一次：

```bash
# crontab 示例
0 2 * * * cd /var/www/nuxt-blog && npm run generate && systemctl reload nginx
```

### 2. 增量更新

对于大型博客，可以实现增量更新：
- 只重新构建变化的文章
- 使用 ISR（Incremental Static Regeneration）

### 3. 备份策略

```bash
# 部署前备份
cp -r /var/www/nuxt-blog /var/www/nuxt-blog.backup.$(date +%Y%m%d)
```

### 4. 监控和日志

```bash
# 实时监控
tail -f /var/log/nginx/nuxt-blog-access.log
tail -f /var/log/nginx/nuxt-blog-error.log
```

## 📈 构建统计

典型项目的构建输出：

```
✓ Generated 52 routes in 15 seconds
  ├─ / (1.2s)
  ├─ /search (0.8s)
  ├─ /articles/article-1 (0.3s)
  ├─ /articles/article-2 (0.3s)
  ├─ ...
  └─ /articles/article-50 (0.3s)
```

## 🎉 总结

本项目采用 **SSG + 客户端分页/搜索** 的混合方案：

**优点：**
- ✅ 所有页面都是静态 HTML，加载速度快
- ✅ SEO 友好，每个页面都有完整的 HTML
- ✅ 可以部署到任何静态托管服务
- ✅ 减少了服务器压力

**注意事项：**
- ⚠️ 文章内容过多时需要限制数量
- ⚠️ 新增文章需要重新构建
- ⚠️ 搜索和分页在客户端进行

---

**准备好构建了吗？** 🚀

```bash
npm run generate
```
