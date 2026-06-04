# SSG 路由生成最终解决方案

## 🎯 问题根源

在 Nuxt 3 中，**动态生成预渲染路由**非常困难，因为：
1. `nitro.prerender.routes` 不支持异步函数
2. Nitro 插件的 `callHook('prerender:route')` 不会触发实际预渲染
3. Nuxt 模块需要在构建前就加载完成

## ✅ 解决方案（两步走）

### 方案一：使用脚本生成路由列表（推荐）

#### Step 1: 确保 API 可访问

```bash
# 启动后端 API 服务
# 或确认生产环境 API 地址可用
```

#### Step 2: 运行路由生成脚本

```bash
# 设置环境变量
$env:NUXT_PUBLIC_API_BASE_URL="http://localhost:3000/api"  # Windows PowerShell
# 或
export NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api   # Linux/Mac

# 运行脚本
node scripts/generate-routes.js
```

脚本会输出类似：
```json
[
  "/articles/1",
  "/articles/2",
  "/articles/3",
  ...
]
```

#### Step 3: 复制到 nuxt.config.ts

将输出的数组复制到 [nuxt.config.ts](file://e:\web\project\nuxt-blog\nuxt.config.ts)：

```typescript
nitro: {
  prerender: {
    crawlLinks: true,
    routes: ['/', '/articles/1', '/articles/2', '/articles/3', ...],  // 粘贴这里
    failOnError: false,
    concurrency: 5
  }
}
```

#### Step 4: 执行构建

```bash
npm run generate
```

---

### 方案二：使用 crawler 自动爬取（适合少量文章）

如果文章数量不多（< 50），可以依赖 Nuxt 的 `crawlLinks` 功能：

1. **首页显示所有文章链接**（不分页）
2. **Nuxt 会自动爬取这些链接并预渲染**

修改 [app/pages/index.vue](file://e:\web\project\nuxt-blog\app\pages\index.vue)：

```typescript
// 获取所有文章（不限制数量）
const { data } = await getArticles({
  limit: 1000,  // 获取所有文章
  sortBy: '-publishedAt'
})

allArticles.value = data || []
```

然后在 [nuxt.config.ts](file://e:\web\project\nuxt-blog\nuxt.config.ts) 中启用 `crawlLinks`：

```typescript
nitro: {
  prerender: {
    crawlLinks: true,      // ✅ 自动爬取页面中的链接
    routes: ['/'],         // 从首页开始
    failOnError: false
  }
}
```

**优点：**
- ✅ 无需手动配置
- ✅ 自动发现新文章

**缺点：**
- ️ 文章多时构建慢
- ⚠️ 可能遗漏某些页面

---

## 📝 完整配置示例

### nuxt.config.ts

```typescript
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  app: {
    head: {
      title: '博客',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '基于 Nuxt 3 构建的静态博客' }
      ]
    }
  },
  
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: [
        '/',
        '/search',
        '/articles/1',
        '/articles/2',
        '/articles/3',
        // ... 添加更多文章路由
      ],
      failOnError: false,
      concurrency: 5
    }
  },
  
  devServer: {
    port: 3000
  },
  
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'
    }
  },
  
  vite: {
    css: {
      modules: {
        localsConvention: 'camelCaseOnly',
        generateScopedName: '[local]_[hash:base64:5]'
      }
    }
  }
})
```

---

## 🚀 快速测试

### 1. 使用方案二（crawler）快速测试

这是最简单的方式，适合测试：

```bash
# 1. 确保 API 可访问
# 2. 修改 nuxt.config.ts，只保留 '/' 在 routes 中
# 3. 执行构建
npm run generate

# 4. 查看输出，应该看到 crawler 自动发现了文章链接
```

### 2. 使用方案一（脚本）精确控制

适合生产环境：

```bash
# 1. 运行脚本获取所有文章 ID
node scripts/generate-routes.js

# 2. 复制输出的路由数组到 nuxt.config.ts

# 3. 执行构建
npm run generate

# 4. 验证生成的文件
ls -la .output/public/articles/
```

---

## 🐛 故障排查

### 问题 1: 仍然没有生成文章详情页面

**检查点：**
1. 确认 `routes` 数组中包含文章路由
2. 查看构建日志中是否有 "Prerendering X initial routes"
3. 检查 `.output/public/articles/` 目录是否存在

**调试方法：**
```bash
# 查看构建日志
npm run generate 2>&1 | Select-String "articles"

# 应该看到类似：
# Prerendering 52 routes with crawler
# ├─ /articles/1 (45ms)
# ├─ /articles/2 (42ms)
# ...
```

### 问题 2: 脚本运行失败

**原因：** API 服务未启动

**解决：**
```bash
# 确保 API 可访问
curl http://localhost:3000/api/articles?page=1

# 或使用生产环境 API
$env:NUXT_PUBLIC_API_BASE_URL="https://api.your-domain.com/api"
node scripts/generate-routes.js
```

### 问题 3: 构建时提示 API 连接失败

**解决：**
在 `.env` 文件中配置正确的 API 地址：

```env
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

---

## 💡 最佳实践

### 1. 开发阶段：使用 crawler

```typescript
// nuxt.config.ts
nitro: {
  prerender: {
    crawlLinks: true,
    routes: ['/']
  }
}
```

### 2. 生产部署：手动配置路由

```bash
# 运行脚本获取所有路由
node scripts/generate-routes.js

# 复制到 nuxt.config.ts
# 执行构建
npm run generate
```

### 3. 自动化部署：集成到 CI/CD

```yaml
# .github/workflows/deploy.yml
steps:
  - uses: actions/checkout@v2
  - run: npm install
  - run: node scripts/generate-routes.js > routes.json
  - run: npm run generate
  - run: scp -r .output/public/* user@server:/var/www/nuxt-blog/
```

---

## 📊 预期效果

成功构建后，应该看到：

```
[nitro] ℹ Prerendering 52 routes with crawler
[nitro]   ├─ / (88ms)
[nitro]   ├─ /search (13ms)
[nitro]   ├─ /articles/1 (45ms)
[nitro]   ├─ /articles/2 (42ms)
[nitro]   ├─ /articles/3 (38ms)
[nitro]   └─ ...
```

生成的文件结构：

```
.output/public/
├── articles/
│   ├── 1/
│   │   └── index.html
│   ├── 2/
│   │   └── index.html
│   ├── 3/
│   │   └── index.html
│   └── ...
├── search/
│   └── index.html
├── index.html
└── ...
```

---

## 🎉 总结

由于 Nuxt 3 的限制，**无法在构建时动态添加预渲染路由**。我们提供两种解决方案：

| 方案 | 适用场景 | 优点 | 缺点 |
|------|---------|------|------|
| **Crawler 自动爬取** | 少量文章（< 50） | ✅ 简单<br>✅ 自动发现 | ️ 可能遗漏<br>️ 构建慢 |
| **脚本生成路由列表** | 大量文章（> 50） | ✅ 精确控制<br>✅ 可靠 | ⚠️ 需要手动配置 |

**推荐使用方案二（脚本）**，虽然需要手动配置，但更可靠、可控。

---

**现在可以按照上述步骤操作了！** 🚀
