# 图片压缩工具

一个功能完整的图片压缩工具网站，支持JPG、PNG、WebP格式图片的上传与压缩，提供高、中、低三档预设选项和自定义百分比调节，支持批量处理和下载功能。

## 功能特性

### 图片处理功能
- 支持JPG、PNG、WebP格式图片的上传与压缩
- 单个文件大小上限不低于10MB
- 提供高(80-90%)、中(50-70%)、低(20-40%)三档预设选项
- 支持1-100%自定义百分比调节
- 压缩后图片分辨率保持不变
- 支持单次上传并处理1-10张图片的批量操作

### 用户交互功能
- 直观的拖放上传区域
- 原始图片与压缩后图片的并排对比预览
- 精确展示对比数据：原始/压缩后的文件大小、压缩率、处理耗时
- 为每张压缩完成的图片提供独立下载按钮
- 支持一键下载全部压缩文件(打包为ZIP)

## 技术架构

### 前端实现
- React 18 + Vite
- Tailwind CSS v3
- JavaScript
- HTML5 File API

### 后端实现
- Node.js + Express
- sharp.js (图像处理库)
- multer (文件上传中间件)
- adm-zip (ZIP打包)

## 项目结构

```
VibeCodingImage/
├── frontend/             # 前端代码
│   ├── public/           # 静态资源
│   ├── src/              # 源代码
│   │   ├── components/   # 组件
│   │   ├── hooks/        # 自定义钩子
│   │   ├── utils/        # 工具函数
│   │   ├── App.jsx       # 主应用组件
│   │   ├── main.jsx      # 入口文件
│   │   └── index.css     # 样式文件
│   ├── package.json      # 依赖配置
│   └── tailwind.config.js # Tailwind配置
├── backend/              # 后端代码
│   ├── src/              # 源代码
│   │   ├── routes/       # API路由
│   │   ├── middleware/   # 中间件
│   │   ├── utils/        # 工具函数
│   │   └── app.js        # 主应用文件
│   ├── package.json      # 依赖配置
│   └── .env              # 环境变量
└── README.md             # 项目说明
```

## 安装与部署

### 1. 安装依赖

#### 前端依赖
```bash
cd frontend
npm install
```

#### 后端依赖
```bash
cd backend
npm install
```

### 2. 解决sharp库安装问题

如果在安装后端依赖时遇到sharp库的安装问题，可以尝试以下方法：

1. **方法一：安装Python环境**
   - 安装Python 3.6+版本
   - 确保Python在系统路径中

2. **方法二：使用预编译的sharp库**
   - 可以尝试使用不同版本的sharp库，或者使用其他不需要编译的图像处理库

3. **方法三：在Linux环境中安装**
   - sharp库在Linux环境中通常更容易安装，因为大多数Linux发行版已经预装了必要的依赖

### 3. 启动服务

#### 启动后端服务
```bash
cd backend
npm start
```

#### 启动前端服务
```bash
cd frontend
npm run dev
```

### 4. 访问网站

在浏览器中访问：http://localhost:5173

## API 端点

- `POST /api/upload/single` - 上传单个图片
- `POST /api/upload/multiple` - 上传多个图片
- `POST /api/compress/single` - 压缩单个图片
- `POST /api/compress/multiple` - 压缩多个图片
- `GET /api/download/:filename` - 下载单个压缩文件
- `POST /api/download/all` - 下载所有压缩文件（ZIP）
- `GET /health` - 健康检查

## 测试图片

项目中包含以下测试图片，用于验证压缩功能：

1. `test-image-1.jpg` - JPG格式，高分辨率图片
2. `test-image-2.png` - PNG格式，带透明度的图片
3. `test-image-3.webp` - WebP格式，现代图片格式

## 性能优化

- 前端：使用React的useState和useEffect钩子进行状态管理，避免不必要的渲染
- 后端：使用sharp.js的异步API，避免阻塞主线程
- 服务器：实现了临时文件的自动清理机制，确保磁盘空间

## 安全考虑

- 文件类型验证：只允许上传JPG、PNG、WebP格式的图片
- 文件大小限制：单个文件大小不超过10MB
- 临时文件管理：定期清理临时文件，避免磁盘空间耗尽
- CORS配置：只允许指定域名的请求

## 浏览器兼容性

- 支持所有现代浏览器（Chrome、Firefox、Safari、Edge）
- 响应式设计，支持320px-1920px宽度范围

## 许可证

MIT License
