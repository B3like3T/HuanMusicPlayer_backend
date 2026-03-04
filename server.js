// server.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import multer from 'multer';  // ✅ 添加这一行

import songsRouter from './routes/songs.js';
import playlistsRouter from './routes/playlists.js';
import uploadRouter from './routes/upload.js';

//加载.ev文件中的环境变量
dotenv.config();

// 设置 __dirname 的替代方案
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();  //创建express实例

const PORT = process.env.PORT || 3000; // 指定端口号,优先使用环境变量


// 全局中间件
app.use(cors());                    // 允许前端跨域请求
app.use(express.json());            // 解析JSON请求体
app.use(express.urlencoded({ extended: true })); //解析表单数据


// 静态文件服务 - 让前端能访问上传的音频文件
// 例如：前端访问 http://localhost:3000/uploads/歌曲.mp3 就能获取到文件
app.use('/uploads', express.static(path.join(__dirname, 'data/uploads')));


// 请求日志中间件-用于记录所有请求
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next(); //用next()继续处理请求
});

// 注册路由，所有API都用/api开头
app.use('/api/songs', songsRouter);//处理歌曲相关的请求，songRouter来自'./routes/songs.js'
app.use('/api/playlists', playlistsRouter);//处理歌单相关的请求
app.use('/api/upload', uploadRouter);//处理文件上传相关的请求



// Multer错误处理中间件
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // Multer特定的错误
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ 
        success: false, 
        error: '文件大小超过限制（音频50MB，图片10MB）' 
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ 
        success: false, 
        error: '文件数量超过限制' 
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ 
        success: false, 
        error: '意外的文件字段名' 
      });
    }
  }
  
  // 其他错误传递给下一个错误处理中间件
  next(err);
});


// 启动服务器,也记住了很多要执行的函数，再发动

//相当于开放了一个窗口！！
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});


//app.use()
/* 基本语法
app.use([path], callback [, callback...])
中间件就是在"请求"到达"路由处理"之前执行的函数。





*/