# 🔧 开发模式详情页问题诊断与修复

## 📋 问题描述

在 `npm run dev` 开发模式下：
- ✅ 首页列表正常显示
- ❌ 点击文章跳转到详情页时出现问题

## 🔍 原因分析

这是 **Nuxt 3 SSG/SSR 的正常行为**：

### 开发模式 vs 生产模式

| 模式 | 路由生成方式 | 数据获取时机 |
|------|------------|------------|
| **开发模式** (`dev`) | 动态路由 `[slug]` | 运行时（客户端访问时） |
| **生产模式** (`generate`) | 预渲染所有页面 | 构建时 |

### 为什么会有这个问题？

```typescript
// app/server/plugins/ssg-routes.ts
export default defineNitroPlugin(async (nitroApp) => {
  if (!import.meta.prerender) return  // ⚠️ 开发模式下不执行
  
  // 这段代码只在 npm run generate 时执行
  // 开发模式下不会自动获取所有文章路由
})
```

## ✅ 解决方案

### 方案一：使用动态路由（当前方案）✅

Nuxt 3 的动态路由 `[slug].vue` 在开发模式下完全正常工作：

```
app/pages/articles/[slug].vue
         ↓
   http://localhost:3000/articles/any-slug-here
```

**优点：**
- ✅ 无需配置
- ✅ 支持任意 slug
- ✅ 开发体验好

**使用方法：**
直接在浏览器访问：`http://localhost:3000/articles/123`

### 方案二：开发时预注册路由（可选）

如果想在开发时也看到所有路由，可以修改 `nuxt.config.ts`：

```typescript
export default defineNuxtConfig({
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/', '/articles/sample-article'], // 添加示例路由
      failOnError: false
    }
  }
})
```

## 🐛 调试步骤

### 1. 检查浏览器控制台

点击文章卡片时，应该看到：

```javascript
🖱️ [首页] 点击文章: {
  id: 1,
  slug: "my-article",
  title: "我的文章",
  targetUrl: "/articles/my-article"
}
```

### 2. 检查网络后的日志

进入详情页后，应该看到：

```javascript
📝 [文章详情] 开始加载文章: my-article
🔗 [文章详情] API 路径: /articles/my-article
📦 [文章详情] API 返回数据: { ... }
✅ [文章详情] 文章加载成功: 我的文章
```

### 3. 常见错误排查

#### 错误 1: 404 Not Found

```
❌ [文章详情] 加载失败: 文章不存在
```

**原因：**
- API 返回空数据
- Slug 不正确

**解决：**
```bash
# 直接测试 API
curl http://localhost:3000/api/articles/your-slug
```

#### 错误 2: Failed to fetch

```
❌ [文章详情] 加载异常: Failed to fetch
```

**原因：**
- API 服务未启动
- API 地址配置错误

**解决：**
```bash
# 检查 .env 配置
cat .env

# 应该包含
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

#### 错误 3: CORS 错误

```
Access to fetch at '...' has been blocked by CORS policy
```

**原因：**
- 后端 API 未启用 CORS

**解决：**
在后端 API 添加 CORS 头，或在 Nginx 中配置。

## 🔧 快速测试

### 测试 API 是否正常

```bash
# 测试文章列表
curl http://localhost:3000/api/articles?page=1&limit=1

# 测试文章详情（替换 ID）
curl http://localhost:3000/api/articles/1
```

### 测试路由是否正常

在浏览器控制台运行：

```javascript
// 查看当前路由信息
console.log(window.location.pathname)

// 手动导航到详情页
window.location.href = 'http://localhost:3000/articles/test-slug'
```

## 💡 最佳实践

### 1. 开发时使用调试日志

我已经在项目中添加了详细的调试日志：

```typescript
console.log('📝 [文章详情] 开始加载文章:', slugOrId)
console.log('📦 [文章详情] API 返回数据:', data)
```

### 2. 检查 API 响应格式

确保后端 API 返回的数据格式符合预期：

```typescript
// useApi.ts 期望的格式
{
  success: true,
  data: { /* 文章内容 */ },
  message: "success"
}
```

### 3. 处理空状态

详情页已经包含了完善的错误处理：

```vue
<div v-if="loading">加载中...</div>
<div v-else-if="error">{{ error }}</div>
<article v-else-if="article">...</article>
```

## 🎯 验证清单

在开发模式下，请确认以下几点：

- [ ] ✅ 首页能正常显示文章列表
- [ ] ✅ 点击文章卡片有 console 日志输出
- [ ] ✅ URL 正确跳转到 `/articles/xxx`
- [ ] ✅ 详情页发起 API 请求
- [ ] ✅ API 返回正确的数据
- [ ] ✅ 页面显示文章内容
- [ ] ✅ 无 CORS 错误
- [ ] ✅ 无 404 错误

## 🚀 生产环境对比

### 开发模式 (`npm run dev`)

```
用户访问 → Nuxt Dev Server → 动态路由 → API 请求 → 渲染页面
```

### 生产模式 (`npm run generate`)

```
构建时：Nitro → 获取所有文章 → 生成静态 HTML
部署后：用户访问 → Nginx → 静态 HTML → 立即显示
```

## 📞 需要帮助？

如果按照以上步骤仍然无法解决，请提供：

1. 浏览器控制台的完整日志
2. Network 面板中的 API 请求截图
3. `.env` 文件内容（隐藏敏感信息）
4. 后端 API 的测试结果

---

**记住：开发模式下详情页是动态的是正常行为！** ✨

只要 API 正常，点击文章后应该能看到完整的调试日志和页面内容。
