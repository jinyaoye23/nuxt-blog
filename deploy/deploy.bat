@echo off
REM ======================================
REM Nuxt Blog SSG 部署脚本 (Windows)
REM ======================================

echo.
echo ======================================
echo 开始部署 Nuxt Blog
echo ======================================
echo.

REM 1. 构建项目
echo 步骤 1/3: 构建项目...
call npm run generate

if %errorlevel% neq 0 (
    echo.
    echo [错误] 构建失败！
    pause
    exit /b 1
)

echo.
echo [成功] 构建完成
echo.

REM 2. 提示用户手动上传
echo ======================================
echo 构建完成！
echo ======================================
echo.
echo 静态文件位于: .output\public 目录
echo.
echo 请使用以下方式之一上传到服务器:
echo.
echo 方式1 - 使用 SCP (需要安装 Git Bash 或 WSL):
echo   scp -r .output\public\* user@your-server:/var/www/nuxt-blog/
echo.
echo 方式2 - 使用 WinSCP 或其他 FTP 工具
echo   - 主机: your-server-ip
echo   - 用户名: your-username
echo   - 目标路径: /var/www/nuxt-blog
echo.
echo 方式3 - 使用 rsync (推荐):
echo   rsync -avz .output\public\ user@your-server:/var/www/nuxt-blog/
echo.
echo ======================================
echo.
echo 上传完成后，请在服务器上执行:
echo   sudo nginx -t
echo   sudo systemctl restart nginx
echo.
echo ======================================

pause
