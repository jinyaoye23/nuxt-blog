<template>
  <div class="app-layout">
    <header class="app-header">
      <nav class="nav-container">
        <NuxtLink to="/" class="logo">我的博客</NuxtLink>
        <div class="nav-links">
          <NuxtLink to="/" class="nav-link">首页</NuxtLink>
        </div>
      </nav>
    </header>
    
    <main class="app-main">
      <slot />
    </main>
    
    <footer class="app-footer">
      <p>&copy; {{ new Date().getFullYear() }} 我的博客. All rights reserved.</p>
    </footer>
  </div>
</template>

<style lang="less" scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
  
  .nav-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 15px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .logo {
    font-size: 24px;
    font-weight: bold;
    color: #1890ff;
    text-decoration: none;
    
    &:hover {
      color: #40a9ff;
    }
  }
  
  .nav-links {
    display: flex;
    gap: 20px;
  }
  
  .nav-link {
    color: #333;
    text-decoration: none;
    font-size: 16px;
    
    &:hover {
      color: #1890ff;
    }
    
    &.router-link-active {
      color: #1890ff;
    }
  }
}

.app-main {
  flex: 1;
  background: #f5f5f5;
}

.app-footer {
  background: white;
  padding: 20px;
  text-align: center;
  border-top: 1px solid #e0e0e0;
  
  p {
    margin: 0;
    color: #666;
    font-size: 14px;
  }
}
</style>
