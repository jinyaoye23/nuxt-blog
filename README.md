# Nuxt Blog - SSG 静态站点

基于 Nuxt 3 + TypeScript 构建的静态博客站点，支持文章列表、搜索和详情浏览。

## 🚀 特性

- ✅ Nuxt 3 + Vue 3 组合式 API
- ✅ TypeScript 支持
- ✅ SSG（静态站点生成）
- ✅ Less Module 样式
- ✅ 响应式设计
- ✅ 文章列表分页
- ✅ 关键词搜索
- ✅ SEO 优化

## 📦 安装依赖

```bash
npm install
```

## 🔧 开发

启动开发服务器：

```bash
npm run dev
```

访问 http://localhost:3000

## 🏗️ 构建

生成静态站点：

```bash
npm run generate
```

生成的文件位于 `.output/public` 目录。

## 🌐 部署到 Nginx

### 1. 构建项目

```bash
npm run generate
```

### 2. 配置 Nginx

将 `.output/public` 目录的内容复制到 Nginx 的网站根目录，然后配置 Nginx：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/nuxt-blog;
    index index.html;
    
    # 启用 gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # 静态资源缓存
    location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 3. 重启 Nginx

```bash
sudo systemctl restart nginx
```

## 📁 项目结构

```
nuxt-blog/
├── app/
│   ├── assets/styles/       # 样式文件
│   │   ├── variables.module.less  # 全局变量
│   │   ├── home.module.less       # 首页样式
│   │   └── article.module.less    # 文章详情页样式
│   ├── composables/         # 组合式函数
│   │   ├── useApi.ts        # API 工具
│   │   ├── useArticles.ts   # 文章相关
│   │   ├── useCategories.ts # 分类相关
│   │   └── useTags.ts       # 标签相关
│   ├── layouts/             # 布局组件
│   │   └── default.vue      # 默认布局
│   ├── pages/               # 页面组件
│   │   ├── index.vue        # 首页
│   │   ├── search.vue       # 搜索页
│   │   └── articles/
│   │       └── [slug].vue   # 文章详情
│   └── app.vue              # 主应用组件
├── types/                   # TypeScript 类型定义
│   └── index.ts
├── .env                     # 环境变量
├── nuxt.config.ts           # Nuxt 配置
└── package.json
```

## ⚙️ 配置

### 环境变量

在 `.env` 文件中配置 API 地址：

```env
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

生产环境修改为实际 API 地址：

```env
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

## 🎨 样式定制

所有样式使用 Less Module，全局变量在 `app/assets/styles/variables.module.less` 中定义：

```less
@primary-color: #1890ff;
@text-color: #333;
@border-color: #e0e0e0;
// ... 更多变量
```

## 📝 API 接口

项目使用后端提供的 RESTful API，主要接口包括：

- `GET /api/articles` - 获取文章列表
- `GET /api/articles/:id` - 获取文章详情
- `GET /api/categories` - 获取分类列表
- `GET /api/tags` - 获取标签列表

详细 API 文档请参考：`E:\web\project\my-blog-admin\NUXT_INTEGRATION_GUIDE.md`

## 🔍 功能说明

### 首页
- 显示文章列表（每页 10 条）
- 支持关键词搜索
- 分页导航
- 按发布时间排序

### 搜索页
- 根据关键词搜索文章
- 显示搜索结果
- 支持分页

### 文章详情页
- 显示完整文章内容
- 展示作者、分类、标签信息
- 阅读统计
- SEO Meta 标签

## 📊 TypeScript 类型

项目包含完整的 TypeScript 类型定义，位于 `types/index.ts`。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT
