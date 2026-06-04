# 🚀 快速启动指南

## ✅ 项目已就绪！

您的 Nuxt Blog SSG 项目已经创建完成并正在运行！

## 📍 当前状态

- ✅ 开发服务器已启动
- ✅ 访问地址：**http://localhost:3000**
- ✅ 项目路径：`e:\web\project\nuxt-blog`

## 🎯 立即开始

### 1. 查看网站

在浏览器中打开：**http://localhost:3000**

您会看到：
- 📋 文章列表页面（首页）
- 🔍 搜索框
- 📄 分页导航

### 2. 测试功能

#### 浏览文章
- 首页显示所有文章（每页 10 条）
- 点击文章卡片查看详情

#### 搜索文章
- 在搜索框输入关键词
- 按回车或点击"搜索"按钮
- 查看搜索结果

#### 查看详情
- 点击任意文章进入详情页
- 查看完整内容、作者、标签等信息

### 3. 修改代码

#### 修改样式
编辑 `app/assets/styles/home.module.less` 调整首页样式：

```less
// 例如：修改主题色
@primary-color: #ff4d4f;  // 改为红色
```

#### 修改布局
编辑 `app/layouts/default.vue` 调整导航栏和页脚

#### 添加页面
在 `app/pages/` 目录下创建新的 `.vue` 文件

## 🔧 常用命令

```bash
# 开发模式（已运行）
npm run dev

# 构建生产版本
npm run generate

# 预览生产构建
npm run preview

# 安装新依赖
npm install <package-name>
```

## 📝 重要文件

| 文件 | 用途 |
|------|------|
| `nuxt.config.ts` | Nuxt 配置文件 |
| `.env` | 环境变量（API 地址） |
| `app/pages/index.vue` | 首页组件 |
| `app/pages/search.vue` | 搜索页面 |
| `app/pages/articles/[slug].vue` | 文章详情页 |
| `app/composables/useApi.ts` | API 工具类 |
| `app/assets/styles/*.less` | 样式文件 |

## ⚙️ 配置 API

如果您的后端 API 不在默认地址，请修改 `.env` 文件：

```env
# 当前配置
NUXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

# 生产环境
# NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

修改后重启开发服务器：
1. 在终端按 `Ctrl+C` 停止服务器
2. 重新运行 `npm run dev`

## 🎨 自定义示例

### 修改每页显示数量

编辑 `app/pages/index.vue` 和 `app/pages/search.vue`：

```typescript
const { data, pagination: pag, error: err } = await getArticles({
  page,
  limit: 20,  // 改为每页 20 条
  sortBy: '-publishedAt'
})
```

### 添加分类页面

1. 创建 `app/pages/categories.vue`
2. 使用 `useCategories()` composable
3. 调用 `getCategories()` 获取分类列表

### 修改排序方式

编辑 `app/pages/index.vue`：

```typescript
// 按阅读量排序
sortBy: '-viewCount'

// 按点赞数排序
sortBy: '-likeCount'

// 按评论数排序
sortBy: '-commentCount'
```

## 🐛 遇到问题？

### API 请求失败

检查：
1. 后端 API 是否运行
2. `.env` 中的地址是否正确
3. 浏览器控制台的错误信息

### 样式不生效

检查：
1. Less Module 文件名是否为 `*.module.less`
2. 导入路径是否正确
3. 清除浏览器缓存

### 页面空白

检查：
1. 控制台是否有 JavaScript 错误
2. API 是否返回数据
3. 路由配置是否正确

## 📚 详细文档

- **README.md** - 项目说明和功能介绍
- **DEPLOYMENT.md** - 详细的部署指南
- **PROJECT_SUMMARY.md** - 完整的项目总结

## 🌐 部署到生产环境

准备好部署时：

1. 构建静态站点：
   ```bash
   npm run generate
   ```

2. 按照 `DEPLOYMENT.md` 的指南部署到 Nginx

3. 或使用提供的部署脚本：
   ```bash
   # Windows
   deploy\deploy.bat
   
   # Linux/Mac
   bash deploy/deploy.sh
   ```

## 🎉 开始开发！

现在您可以：
- ✏️ 编辑页面组件
- 🎨 自定义样式
- 🔌 连接后端 API
- 🚀 部署到服务器

祝您开发愉快！✨

---

**提示**: 有任何问题，随时查看相关文档或检查浏览器控制台的错误信息。
