# SSG 快速参考卡

## 🚀 一行命令

```bash
# 开发模式
npm run dev

# 生成静态站点
npm run generate

# 预览构建结果
npm run preview
```

## 📋 核心文件

| 文件 | 作用 |
|------|------|
| `nuxt.config.ts` | SSG 配置 |
| `app/server/plugins/ssg-routes.ts` | 自动生成文章路由 |
| `app/pages/index.vue` | 首页（客户端分页） |
| `app/pages/search.vue` | 搜索页（客户端搜索） |
| `app/pages/articles/[slug].vue` | 文章详情页 |

## 🔧 常用配置

### 修改每页显示数量

编辑 `app/pages/index.vue`:
```typescript
const pageSize = 20  // 默认 10
```

### 修改 API 地址

编辑 `.env`:
```env
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

### 限制文章数量

编辑 `app/pages/index.vue`:
```typescript
const { data } = await getArticles({
  limit: 50,  // 最多 50 篇
  sortBy: '-publishedAt'
})
```

## 🐛 故障排查

| 问题 | 解决方案 |
|------|---------|
| 构建失败 | 检查 API 是否运行，`.env` 是否正确 |
| 页面空白 | 查看浏览器控制台错误 |
| 404 错误 | 检查 Nginx 配置中的 `try_files` |
| 样式丢失 | 清除浏览器缓存，重新构建 |

## 📊 SSG 流程

```
npm run generate
    ↓
获取所有文章列表
    ↓
为每篇文章生成路由
    ↓
预渲染 HTML
    ↓
输出到 .output/public
    ↓
部署到 Nginx
```

## 💡 提示

- ✅ 新增文章后需要重新构建
- ✅ 搜索和分页在客户端进行
- ✅ 所有页面都是静态 HTML
- ✅ SEO 友好，包含完整 Meta 标签

---

**详细说明请查看：** [SSG_BUILD_GUIDE.md](./SSG_BUILD_GUIDE.md)
