# CSS Module 使用指南

## 📖 问题说明

在 Nuxt 3 中使用 Less Module 时，有两种方式引用样式类。

## ✅ 正确用法（推荐）

### 方式一：使用 `<style module>` + `$style`（**最推荐**）

这是 Nuxt 3 **内置的 CSS Module 支持**，无需手动 import 样式文件。

#### 代码示例：

```vue
<template>
  <div :class="$style.home">
    <h1 :class="$style.title">标题</h1>
  </div>
</template>

<script setup lang="ts">
// 不需要 import styles!
</script>

<style module lang="less">
@import url('~/assets/styles/home.module.less');
</style>
```

#### 优点：
- ✅ 类型安全（TypeScript 自动推断）
- ✅ 编译时检查
- ✅ 自动作用域隔离
- ✅ 无需手动导入
- ✅ 性能更好

#### 访问方式：
- 模板中：`:class="$style.className"`
- Script 中：`const styles = useCssModule()` → `styles.className`

---

### 方式二：使用 `import` + 对象访问

如果需要动态使用样式，可以手动导入。

#### 代码示例：

```vue
<template>
  <div :class="styles.home">
    <h1 :class="styles.title">标题</h1>
  </div>
</template>

<script setup lang="ts">
import styles from '~/assets/styles/home.module.less'
</script>
```

#### 优点：
- ✅ 可以在 script 中动态操作样式
- ✅ 更灵活

#### 缺点：
- ⚠️ 需要手动 import
- ⚠️ 可能缺少完整的类型提示

---

## ❌ 错误用法

### 常见错误：

```vue
<!-- 错误 1: 没有使用 <style module> 却用 $style -->
<template>
  <div :class="$style.home">  <!-- ❌ 报错：$style 未定义 -->
</template>

<style lang="less">  <!-- 缺少 module 属性 -->
@import url('~/assets/styles/home.module.less');
</style>
```

```vue
<!-- 错误 2: 使用了 <style module> 却用 import -->
<template>
  <div :class="styles.home">  <!-- ❌ styles 未定义 -->
</template>

<script setup>
import styles from '~/assets/styles/home.module.less'  // ❌ 不需要
</script>

<style module lang="less">  <!-- 有了 module，不能用 import -->
@import url('~/assets/styles/home.module.less');
</style>
```

---

## 🎯 本项目采用的方案

**统一使用方式一**：`<style module>` + `$style`

### 原因：
1. ✅ Nuxt 3 官方推荐
2. ✅ 更符合 Vue 3 SFC 规范
3. ✅ 更好的 TypeScript 支持
4. ✅ 代码更简洁

### 文件结构：

```vue
<template>
  <!-- 使用 $style.xxx 访问 -->
  <div :class="$style.container">
    <h1 :class="$style.title">标题</h1>
  </div>
</template>

<script setup lang="ts">
// 不需要 import styles
const doSomething = () => {
  // 如果需要在 script 中使用
  const styles = useCssModule()
  console.log(styles.container)
}
</script>

<!-- 重要：添加 module 和 lang 属性 -->
<style module lang="less">
@import url('~/assets/styles/xxx.module.less');
</style>
```

---

## 🔧 配置说明

Nuxt 3 已经内置了 CSS Module 支持，**无需额外配置**。

如果需要自定义 CSS Module 的行为，可以在 `nuxt.config.ts` 中配置：

```typescript
export default defineNuxtConfig({
  vite: {
    css: {
      modules: {
        // 自定义本地标识符
        localsConvention: 'camelCaseOnly',
        // 生成唯一的类名
        generateScopedName: true
      }
    }
  }
})
```

---

## 💡 最佳实践

### 1. 保持一致性
项目中所有页面统一使用同一种方式（方式一）。

### 2. 命名规范
Less Module 文件命名：`xxx.module.less`

### 3. 组织样式
```
app/assets/styles/
├── variables.module.less  # 全局变量
├── home.module.less       # 首页样式
├── article.module.less    # 文章页样式
└── ...
```

### 4. 使用变量
```less
// variables.module.less
@primary-color: #1890ff;
@text-color: #333;

// home.module.less
@import './variables.module.less';

.home {
  color: @text-color;
  
  .link {
    color: @primary-color;
  }
}
```

---

## 🐛 常见问题

### Q1: 修改样式后不生效？

**A:** 
1. 检查是否添加了 `module` 属性
2. 清除浏览器缓存
3. 重启开发服务器

### Q2: TypeScript 报错找不到 `$style`？

**A:** 
确保已创建 `app/types/global.d.ts` 类型声明文件。

### Q3: 如何在 script 中使用样式？

**A:** 
```typescript
const styles = useCssModule()
console.log(styles.className)
```

### Q4: 可以使用普通 `<style>` 吗？

**A:** 
可以，但不推荐。普通 `<style>` 会全局生效，可能导致样式冲突。

---

## 📚 参考文档

- [Nuxt 3 CSS Modules](https://nuxt.com/docs/guide/concepts/css-modules)
- [Vue SFC CSS Features](https://vuejs.org/api/sfc-css-features.html)
- [CSS Modules Specification](https://github.com/css-modules/css-modules)

---

**总结：始终使用 `<style module lang="less">` + `$style.xxx` 的方式！** ✨
