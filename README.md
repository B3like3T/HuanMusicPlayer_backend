# 音乐播放器后端

一个功能完善的音乐播放器后端服务,提供歌曲管理、文件上传、音频流播放和歌单管理等核心功能。

## 技术栈

- **Node.js** - 运行时环境
- **Express.js** - Web框架
- **MySQL2** - 数据库驱动
- **Multer** - 文件上传处理
- **CORS** - 跨域资源共享
- **uuid** - 唯一标识符生成

## 项目结构

```
music-player-backend/
├── config/                 # 配置文件
│   └── db.js              # 数据库配置
├── controllers/           # 控制器
│   └── songController.js  # 歌曲业务逻辑
├── models/                # 数据模型
│   └── Song.js            # 歌曲数据模型
├── routes/                # 路由定义
│   ├── songs.js           # 歌曲API路由
│   └── upload.js          # 文件上传路由
├── utils/                 # 工具函数
│   └── dbHandler.js       # 数据库CRUD操作
├── uploads/               # 上传文件存储目录
│   ├── audio/             # 音频文件
│   └── covers/            # 封面图片
├── .env                   # 环境变量配置
├── server.js              # 服务器入口文件
└── package.json           # 项目依赖
```

## 功能特性

### 歌曲管理
- 获取所有歌曲列表
- 根据ID获取单首歌曲
- 添加新歌曲
- 更新歌曲信息
- 删除歌曲

### 文件上传
- 音频文件上传(MP3格式)
- 封面图片上传(JPG/PNG格式)
- UUID自动命名避免冲突
- 文件类型和大小验证

### 音频流播放
- 支持Range Request实现音频seek
- 流式传输音频文件
- 支持边下边播

### 歌单管理
- 获取所有歌单
- 根据ID获取歌单详情
- 创建新歌单
- 更新歌单信息
- 删除歌单

## 数据库设计

### songs 表
```sql
CREATE TABLE songs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    artist VARCHAR(255),
    album VARCHAR(255),
    duration INT,
    audio_path VARCHAR(500),
    cover_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### playlists 表
```sql
CREATE TABLE playlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    cover_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### playlist_songs 表
```sql
CREATE TABLE playlist_songs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    playlist_id INT,
    song_id INT,
    added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
);
```

## API端点

### 歌曲相关
- `GET /api/songs` - 获取所有歌曲
- `GET /api/songs/:id` - 获取指定歌曲
- `POST /api/songs` - 添加新歌曲
- `PUT /api/songs/:id` - 更新歌曲信息
- `DELETE /api/songs/:id` - 删除歌曲

### 文件上传
- `POST /api/upload/audio` - 上传音频文件
- `POST /api/upload/cover` - 上传封面图片
- `GET /api/audio/:filename` - 获取音频流
- `GET /api/cover/:filename` - 获取封面图片

### 歌单相关
- `GET /api/playlists` - 获取所有歌单
- `GET /api/playlists/:id` - 获取指定歌单
- `POST /api/playlists` - 创建新歌单
- `PUT /api/playlists/:id` - 更新歌单信息
- `DELETE /api/playlists/:id` - 删除歌单

## 环境配置

在 `.env` 文件中配置以下环境变量:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=music_player
DB_PORT=3306
PORT=3000
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

## 安装与运行

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
复制 `.env.example` 到 `.env` 并配置你的数据库连接信息

### 3. 初始化数据库
确保MySQL服务正在运行,并创建数据库:
```sql
CREATE DATABASE music_player;
```

### 4. 启动服务器
```bash
npm start
```

服务器将在 `http://localhost:3000` 启动

## 开发说明

### 架构模式
项目采用MVC分层架构:
- **Model**: 数据模型定义
- **View**: API响应数据
- **Controller**: 业务逻辑处理
- **Routes**: 路由定义和分发

### 数据库操作
使用 `utils/dbHandler.js` 中的通用CRUD函数进行数据库操作,提供统一的错误处理和结果格式化。

### 文件上传
- 音频文件存储在 `uploads/audio/` 目录
- 封面图片存储在 `uploads/covers/` 目录
- 使用UUID生成唯一文件名,避免文件名冲突

### 音频流
实现了Range Request支持,允许客户端进行音频seek操作,提供更好的播放体验。

## 待完善功能

- [ ] 用户认证和授权中间件
- [ ] 歌单功能完善(当前返回模拟数据)
- [ ] 歌曲搜索和筛选功能
- [ ] 用户收藏功能
- [ ] 播放历史记录
- [ ] API文档(Swagger)
- [ ] 单元测试
- [ ] 日志系统

## 许可证

MIT License
