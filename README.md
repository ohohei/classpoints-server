# 班级积分助手 - 部署教程

## 本地测试

```bash
cd server
npm install
npm start
```

然后浏览器打开 http://localhost:3000

---

## 服务器部署步骤

### 1. 购买阿里云/腾讯云服务器

推荐配置：
- 1核1G内存
- 1M带宽
- 系统：CentOS 7 或 Ubuntu 20.04

### 2. 安装 Node.js

**Ubuntu:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

**CentOS:**
```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

### 3. 上传代码

可以用 FileZilla 或 scp 上传：

```bash
# 用 scp 上传（在本机执行）
scp -r server root@你的服务器IP:/root/classpoints
```

### 4. 在服务器上启动

```bash
cd /root/classpoints
npm install
npm start
```

### 5. 开放端口

在云服务器控制台开放 3000 端口

### 6. 访问

浏览器打开：http://你的服务器IP:3000

---

## 保持后台运行

用 PM2 让服务器一直运行：

```bash
npm install -g pm2
pm2 start server.js --name classpoints
pm2 save
pm2 startup
```

---

## 数据备份

数据存在 `/root/classpoints/data.json`

定期备份这个文件即可。