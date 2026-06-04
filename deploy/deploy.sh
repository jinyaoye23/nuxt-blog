#!/bin/bash
# 快速部署脚本 - 将项目上传到服务器并重启 Nginx

# 配置变量
SERVER_USER="your-username"
SERVER_HOST="your-server-ip"
SERVER_PATH="/var/www/nuxt-blog"
PROJECT_NAME="nuxt-blog"

echo "======================================"
echo "开始部署 $PROJECT_NAME"
echo "======================================"

# 1. 构建项目
echo ""
echo "步骤 1/4: 构建项目..."
npm run generate

if [ $? -ne 0 ]; then
    echo "❌ 构建失败！"
    exit 1
fi

echo "✅ 构建成功"

# 2. 压缩文件
echo ""
echo "步骤 2/4: 压缩文件..."
cd .output/public
tar -czf ../$PROJECT_NAME.tar.gz .
cd ../..

echo "✅ 压缩成功"

# 3. 上传到服务器
echo ""
echo "步骤 3/4: 上传到服务器 $SERVER_HOST..."
scp .output/$PROJECT_NAME.tar.gz ${SERVER_USER}@${SERVER_HOST}:/tmp/

if [ $? -ne 0 ]; then
    echo "❌ 上传失败！"
    rm .output/$PROJECT_NAME.tar.gz
    exit 1
fi

echo "✅ 上传成功"

# 4. 在服务器上解压和部署
echo ""
echo "步骤 4/4: 远程部署..."
ssh ${SERVER_USER}@${SERVER_HOST} << EOF
    # 备份旧版本
    if [ -d "$SERVER_PATH" ]; then
        echo "备份当前版本..."
        mv $SERVER_PATH ${SERVER_PATH}.backup.\$(date +%Y%m%d_%H%M%S)
    fi
    
    # 创建目录
    mkdir -p $SERVER_PATH
    
    # 解压新版本
    tar -xzf /tmp/$PROJECT_NAME.tar.gz -C $SERVER_PATH/
    
    # 清理临时文件
    rm /tmp/$PROJECT_NAME.tar.gz
    
    # 设置权限
    chmod -R 755 $SERVER_PATH
    chown -R www-data:www-data $SERVER_PATH
    
    echo "远程部署完成"
EOF

if [ $? -ne 0 ]; then
    echo "❌ 远程部署失败！"
    exit 1
fi

echo "✅ 远程部署成功"

# 5. 测试 Nginx 配置
echo ""
echo "测试 Nginx 配置..."
ssh ${SERVER_USER}@${SERVER_HOST} "sudo nginx -t"

if [ $? -eq 0 ]; then
    echo ""
    echo "重启 Nginx..."
    ssh ${SERVER_USER}@${SERVER_HOST} "sudo systemctl restart nginx"
    echo "✅ Nginx 已重启"
else
    echo "❌ Nginx 配置测试失败，请检查配置"
    exit 1
fi

# 清理本地压缩包
rm -f .output/$PROJECT_NAME.tar.gz

echo ""
echo "======================================"
echo "🎉 部署完成！"
echo "访问: http://${SERVER_HOST}"
echo "======================================"
echo ""
echo "提示: 如果遇到问题，可以回滚到之前的版本"
echo "SSH 到服务器执行: ls -la ${SERVER_PATH}.backup.*"
echo ""
