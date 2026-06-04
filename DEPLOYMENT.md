# 部署指南

本文档详细说明如何将 Nuxt Blog 部署到您的 Nginx 服务器。

## 📋 部署步骤

### 1. 本地构建

在您的开发机器上执行：

```bash
# 安装依赖
npm install

# 生成静态文件
npm run generate
```

构建完成后，所有静态文件将位于 `.output/public` 目录。

### 2. 上传文件到服务器

使用 SCP 或 FTP 将文件上传到服务器：

```bash
# 示例：使用 scp 上传
scp -r .output/public/* user@your-server:/var/www/nuxt-blog/
```

或者使用 rsync：

```bash
rsync -avz .output/public/ user@your-server:/var/www/nuxt-blog/
```

### 3. 配置 Nginx

在服务器上创建 Nginx 配置文件 `/etc/nginx/sites-available/nuxt-blog`：

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    # 网站根目录
    root /var/www/nuxt-blog;
    index index.html;
    
    # 日志配置
    access_log /var/log/nginx/nuxt-blog-access.log;
    error_log /var/log/nginx/nuxt-blog-error.log;
    
    # 启用 gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json application/javascript;
    
    # 静态资源缓存设置
    location ~* \.(jpg|jpeg|png|gif|ico|svg|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    location ~* \.(css|js)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
    
    location ~* \.(woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public";
    }
    
    # 主路由 - SPA 回退
    location / {
        try_files $uri $uri/ /index.html;
        
        # 安全头
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
    }
    
    # 禁止访问隐藏文件
    location ~ /\. {
        deny all;
    }
}
```

### 4. 启用站点并重启 Nginx

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/nuxt-blog /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启 Nginx
sudo systemctl restart nginx
```

### 5. 配置 HTTPS（推荐）

使用 Let's Encrypt 免费 SSL 证书：

```bash
# 安装 certbot
sudo apt-get install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

## 🔧 生产环境配置

### 环境变量

在生产服务器上，您需要修改 `.env` 文件中的 API 地址：

```env
# 生产环境 API 地址
NUXT_PUBLIC_API_BASE_URL=https://api.your-domain.com/api
```

然后重新构建：

```bash
npm run generate
```

### 性能优化建议

1. **启用 CDN**
   - 将静态资源（图片、字体等）托管到 CDN
   - 修改 `nuxt.config.ts` 中的 `app.baseURL`

2. **浏览器缓存**
   - Nginx 配置中已包含缓存设置
   - 可根据需要调整缓存时间

3. **HTTP/2**
   ```nginx
   listen 443 ssl http2;
   ```

4. **资源预加载**
   在页面中添加预加载提示：
   ```html
   <link rel="preload" href="/api/articles" as="fetch">
   ```

## 📊 监控和日志

### 查看访问日志

```bash
# 实时查看访问日志
sudo tail -f /var/log/nginx/nuxt-blog-access.log

# 查看错误日志
sudo tail -f /var/log/nginx/nuxt-blog-error.log
```

### 常用日志分析

```bash
# 统计今日访问量
awk '$4 >= "'$(date '+%d/%b/%Y')'"' /var/log/nginx/nuxt-blog-access.log | wc -l

# 查看最频繁的 IP
awk '{print $1}' /var/log/nginx/nuxt-blog-access.log | sort | uniq -c | sort -rn | head -10
```

## 🔄 持续部署

### 使用 Git Hooks 自动化部署

在服务器上创建裸仓库：

```bash
mkdir -p /var/repo/nuxt-blog.git
cd /var/repo/nuxt-blog.git
git init --bare
```

创建 post-receive hook `/var/repo/nuxt-blog.git/hooks/post-receive`：

```bash
#!/bin/bash
while read oldrev newref branch; do
    if [ "$branch" = "refs/heads/main" ]; then
        echo "Deploying to production..."
        GIT_WORK_TREE=/var/www/nuxt-blog git checkout -f main
        
        cd /var/www/nuxt-blog
        npm ci
        npm run generate
        
        echo "Deployment complete!"
    fi
done
```

本地添加远程仓库：

```bash
git remote add production ssh://user@your-server/var/repo/nuxt-blog.git
git push production main
```

## ⚠️ 常见问题

### 1. 刷新页面出现 404

确保 Nginx 配置中包含：
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 2. API 请求失败

检查：
- `.env` 中的 `NUXT_PUBLIC_API_BASE_URL` 是否正确
- 后端 API 是否允许跨域请求（CORS）
- Nginx 是否正确代理 API 请求

### 3. 样式加载失败

清除浏览器缓存，或修改 Nginx 缓存配置：
```nginx
location ~* \.(css|js)$ {
    expires 1h;  # 开发时缩短缓存时间
    add_header Cache-Control "no-cache";
}
```

### 4. 页面白屏

检查浏览器控制台错误，可能原因：
- JavaScript 文件路径不正确
- Vue/Nuxt 版本兼容问题
- 缺少必要的 polyfill

## 🎯 部署检查清单

部署前请确认：

- [ ] 本地构建成功（`npm run generate`）
- [ ] `.env` 配置正确
- [ ] 所有文件已上传到服务器
- [ ] Nginx 配置已测试（`nginx -t`）
- [ ] DNS 已指向服务器
- [ ] SSL 证书已配置（可选但推荐）
- [ ] 防火墙规则已设置
- [ ] 备份策略已制定

## 📞 技术支持

如遇到问题，请检查：

1. Node.js 版本（建议 v18+）
2. Nginx 版本（建议 1.18+）
3. 日志文件中的错误信息
4. 网络连接和防火墙设置

---

祝部署顺利！🎉
