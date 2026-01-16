const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { setupCleanup } = require('./middleware/cleanup');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 配置CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// 配置静态文件服务
app.use(express.static('public'));

// 配置JSON解析
app.use(express.json());

// 确保临时目录存在
const tempDir = process.env.TEMP_DIR || './temp';
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// 导入路由
const uploadRoutes = require('./routes/upload');
const compressRoutes = require('./routes/compress');
const downloadRoutes = require('./routes/download');

// 使用路由
app.use('/api/upload', uploadRoutes);
app.use('/api/compress', compressRoutes);
app.use('/api/download', downloadRoutes);

// 健康检查端点
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Image Compressor API is running' });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// 启动临时文件清理服务
setupCleanup(app);

// 启动服务器
const port = process.env.PORT || 3001;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

module.exports = app;