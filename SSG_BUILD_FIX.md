# SSG 生产构建完整指南

## 🎯 核心修复内容

### 1. ✅ 使用文章 ID 作为路由

**之前的问题：**
- 使用 `article.slug` 或标题生成 URL
- 可能导致中文、特殊字符等问题

**现在的方案：**
```typescript
// app/server/plugins/ssg-routes.ts
const route = `/articles/${article.id}`  // ✅ 使用数字 ID
```

### 2. ✅ 确保生成所有文章页面

**工作流程：**
```npm run generatenpm run generate
npm run generate
    ↓
启动 Nitro 插件
    ↓
获取第 1 页文章列表（limit=100）
    ↓
循环获取剩余页面
    ↓
为每篇文章生成路由 /articles/:id
    ↓
预渲染 HTML 到 .output/public
```

### 3. ✅ 修复的类型错误

- 添加 `any` 类型标注避免 TypeScript 错误
- 处理 API 返回数据可能为空的情况
- 增强错误处理逻辑

## 📋 构建步骤

### Step 1: 配置生产环境 API

编辑 `.env` 文件：

```env
# 开发环境（本地测试）
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

# 生产环境（实际部署）
# NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

### Step 2: 执行构建

```bash
# 清理旧的构建文件
rm -rf .output

# 执行静态站点生成
npm run generate
```

### Step 3: 查看构建输出

构建过程中会看到详细的日志：

```
🔍 SSG: 开始获取文章列表...
📊 SSG: 共 5 页文章
📄 SSG: 已获取第 2/5 页，当前累计 200 篇
📄 SSG: 已获取第 3/5 页，当前累计 300 篇
📄 SSG: 已获取第 4/5 页，当前累计 400 篇
📄 SSG: 已获取第 5/5 页，当前累计 500 篇
📝 SSG: 共获取 500 篇文章
✅ SSG: 添加路由 /articles/1
✅ SSG: 添加路由 /articles/2
✅ SSG: 添加路由 /articles/3
...
✨ SSG: 所有文章路由已添加完成
```

### Step 4: 验证生成的文件

```bash
# 查看生成的目录结构
ls -la .output/public

# 应该看到类似：
.output/public/
├── articles/
│   ├── 1/
│   │   └── index.html      # 文章 1 的详情页
│   ├── 2/
│   │   └── index.html      # 文章 2 的详情页
│   ├── 3/
│   │   └── index.html      # 文章 3 的详情页
│   └── ...
├── search/
│   └── index.html          # 搜索页
├── _nuxt/                  # 静态资源
├── index.html              # 首页
└── ...
```

### Step 5: 本地预览

```bash
# 预览生成的静态站点
npm run preview

# 访问 http://localhost:3000
```

## 🔍 故障排查

### 问题 1: 没有生成文章详情页面

**检查点：**
1. API 是否正常返回数据
2. 查看构建日志中是否有 "SSG: 共获取 X 篇文章"
3. 检查 `.output/public/articles/` 目录是否存在

**调试方法：**
```bash
# 直接测试 API
curl https://your-api.com/api/articles?page=1&limit=10

# 查看返回格式
{
  "success": true,
  "data": [...],
  "pagination": {
    "pages": 5
  }
}
```

### 问题 2: 构建时提示 API 连接失败

**解决方案：**
```bash
# 1. 确认 API 服务正在运行
# 2. 检查 .env 配置
cat .env

# 3. 测试连接
curl $NUXT_PUBLIC_API_BASE_URL/articles?page=1
```

### 问题 3: 某些文章没有生成

**可能原因：**
- API 分页参数不正确
- 网络请求超时
- 文章状态不是"已发布"

**解决方法：**
在 `app/server/plugins/ssg-routes.ts` 中添加更详细的日志：

```typescript
console.log('📄 文章数据:', article)
console.log('🆔 文章 ID:', article.id)
```

### 问题 4: 生成的路由使用了 slug 而不是 ID

**检查：**
- 确保代码中使用的是 `article.id`
- 查看构建日志中的路由路径

## 📊 性能优化建议

### 1. 限制文章数量

如果文章太多（> 1000），建议限制数量：

```typescript
// app/server/plugins/ssg-routes.ts
const MAX_ARTICLES = 500
if (allArticles.length > MAX_ARTICLES) {
  allArticles = allArticles.slice(0, MAX_ARTICLES)
  console.log(`⚠️ 限制文章数量为 ${MAX_ARTICLES}`)
}
```

### 2. 启用并发请求

```typescript
// 批量获取文章（并行）
const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
const results = await Promise.all(
  pages.map(page => $fetch(`${apiBase}/articles?page=${page}&limit=100`))
)
```

### 3. 缓存 API 响应

创建 `app/server/routes/api/cached-articles.get.ts`：

```typescript
export default defineEventHandler(async (event) => {
  // 实现缓存逻辑
})
```

## 🎯 验证清单

构建完成后，请确认：

- [ ] ✅ 构建日志显示 "共获取 X 篇文章"
- [ ] ✅ 为每篇文章生成了路由
- [ ] ✅ `.output/public/articles/` 目录存在
- [ ] ✅ 每个文章目录下有 `index.html` 文件
- [ ] ✅ 本地预览可以正常访问
- [ ] ✅ 首页链接指向 `/articles/:id`
- [ ] ✅ 详情页正确显示文章内容

## 🚀 部署到 Nginx

```bash
# 上传生成的文件
scp -r .output/public/* user@your-server:/var/www/nuxt-blog/

# 或使用部署脚本
bash deploy/deploy.sh

# Nginx 配置参考 deploy/nginx.conf
```

## 💡 关键配置说明

### nuxt.config.ts

```typescript
nitro: {
  prerender: {
    crawlLinks: true,      // ✅ 自动爬取页面链接
    routes: ['/'],         // ✅ 初始路由
    failOnError: false     // ✅ 单个页面失败不影响整体
  }
}
```

### 路由生成规则

| 页面类型 | 路由格式 | 示例 |
|---------|---------|------|
| 首页 | `/` | `/` |
| 搜索页 | `/search` | `/search` |
| 文章详情 | `/articles/:id` | `/articles/123` |

---

**准备好构建了吗？** 🚀

```bash
npm run generate
```
