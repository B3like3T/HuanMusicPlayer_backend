// routes/upload.js
import express from 'express';
import multer from 'multer';    //处理文件上传的中间件库，可以使用其函数
import path from 'path';    //  处理文件路径
import { v4 as uuidv4 } from 'uuid';    //生成唯一文件名
import { fileURLToPath } from 'url';    //ES Module中获取路径

//import { readSongs, writeSongs, getAudioInfo } from '../utils/fileHandler.js';
// 改用这个
import { readSongs, addSong } from '../utils/dbHandler.js';

import Song from '../models/Song.js';
import { promises as fs } from 'fs';
const router = express.Router();   
/*
// 整个服务器就像一个大楼
const app = express();  // 这是总服务台

// 你创建了不同的办事窗口
const songsRouter = express.Router();    // 歌曲业务窗口
const playlistsRouter = express.Router(); // 歌单业务窗口
const uploadRouter = express.Router();    // 上传业务窗口

// 每个窗口都有自己的办事流程
uploadRouter.post('/', ...);  // 上传窗口的规则
uploadRouter.post('/batch', ...);  // 上传窗口的另一个规则

// 最后把这些窗口挂载到不同的楼层,用特殊词才能触发
app.use('/api/songs', songsRouter);    // 2楼办歌曲
app.use('/api/playlists', playlistsRouter); // 3楼办歌单
app.use('/api/upload', uploadRouter);  // 1楼办上传 
// */



//ES Module中获取当前文件目录
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 创建存储引擎实例：配置文件上传，配置文件的存储方式为硬盘存储（而非内存）
const storage = multer.diskStorage({
    //指定参数1文件保存位置
    destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../data/uploads'));
    //文件会保存在：项目目录/data/uploads/
  },
  //指定参数2文件名
  filename: (req, file, cb) => {
    const uniqueName = uuidv4() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

// 创建 Multer 上传中间件实例,配置multer，设置文件大小限制，以及文件类型限制

const upload = multer({
    storage,  //参数1：储存引擎
    limits: { fileSize: 50 * 1024 * 1024 }, // 限制50MB
    fileFilter: (req, file, cb) => {
      // 调试：打印实际接收到的文件类型
      console.log('🔍 接收到文件:', {
        originalname: file.originalname,
        mimetype: file.mimetype,
        fieldname: file.fieldname
      });

      // 扩展支持的音频类型
      const allowedTypes = [
        'audio/mpeg',      // MP3
        'audio/mp3',       // MP3 (某些浏览器)
        'audio/wav',       // WAV
        'audio/flac',      // FLAC
        'audio/m4a',       // M4A
        'audio/x-m4a',     // M4A (某些浏览器)
        'audio/mp4',       // MP4 音频
        'audio/aac',       // AAC
        'audio/ogg',       // OGG
        'audio/webm',      // WebM 音频
        'audio/x-wav'      // WAV (某些浏览器)
      ];

      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        console.error('❌ 不支持的文件类型:', file.mimetype);
        cb(new Error(`不支持的文件类型: ${file.mimetype}`));
      }
    }
  });

// 上传单首歌曲
router.post('/', upload.single('audio'), 
 async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: '请选择音频文件' });
    }
    
     // 创建歌曲数据
     const songData = {
      title: req.body.title || path.basename(req.file.originalname, path.extname(req.file.originalname)),
      artist: req.body.artist || '未知艺术家',
      album: req.body.album || '',
      genre: req.body.genre || '',
      year: req.body.year ? parseInt(req.body.year) : null,
      url: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      format: path.extname(req.file.originalname).slice(1),
      lyric: req.body.lyric || '',
      coverUrl: req.body.coverUrl || ''
  };
    
    
    // 使用MySQL保存
    const savedSong = await addSong(songData);

    res.json({ success: true, data: savedSong });
  } catch (error) {
      res.status(500).json({ success: false, error: error.message });
  }
});


// 批量上传
router.post('/batch', upload.array('audio', 10), 
 async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: '请选择音频文件' });
    }
    
    const songs = await readSongs();
    const newSongs = [];
    
    for (const file of req.files) {
      const songData = {
        title: path.basename(file.originalname, path.extname(file.originalname)),
        artist: '未知艺术家',
        url: `/uploads/${file.filename}`,
        fileSize: file.size,
        format: path.extname(file.originalname).slice(1)
    };
      
      const savedSong = await addSong(songData);
      newSongs.push(songData);
      
    }
    //取消writeSongs,放弃json
    res.json({ success: true, data: newSongs });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});



// ==================== 图片上传配置 ====================

// 图片上传的存储配置
const coverStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      const coverDir = path.join(__dirname, '../data/uploads/covers');
      cb(null, coverDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = uuidv4() + path.extname(file.originalname);
      cb(null, uniqueName);
    }
  });
  
  // 图片上传中间件配置
  const coverUpload = multer({
    storage: coverStorage,
    limits: {
      fileSize: 10 * 1024 * 1024 // 限制10MB
    },
    fileFilter: (req, file, cb) => {
      // 允许的图片类型
      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp'
      ];
      
      // 检查文件类型
      if (!allowedTypes.includes(file.mimetype)) {
        return cb(new Error('不支持的图片格式，仅支持 JPG、PNG、GIF、WebP'));
      }
      
      // 验证文件扩展名
      const ext = path.extname(file.originalname).toLowerCase();
      const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
      if (!allowedExts.includes(ext)) {
        return cb(new Error('不支持的文件扩展名'));
      }
      
      cb(null, true);
    }
  });
  
  // ==================== 图片上传路由 ====================
  
  // 上传单个封面图片
  // POST /api/upload/cover
  router.post('/cover', 
    coverUpload.single('cover'), 
    async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: '请选择图片文件' 
        });
      }
      
      // 返回图片URL，以便于更新json中的
      const coverUrl = `/uploads/covers/${req.file.filename}`;
      
     
      res.json({ 
        success: true, 
        data: {
            url: coverUrl,
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype
        }
    });
} catch (error) {
    res.status(500).json({ success: false, error: error.message });
}
});
  
  // 批量上传封面图片
  // POST /api/upload/covers
  router.post('/covers', 
    coverUpload.array('covers', 5), 
    async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ 
          success: false, 
          error: '请选择图片文件' 
        });
      }
      
      const covers = req.files.map(file => ({
        url: `/uploads/covers/${file.filename}`,
        filename: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype
      }));
      
      res.json({ 
        success: true, 
        data: covers 
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  });
  
  // 删除封面图片
  // DELETE /api/upload/cover/:filename
  router.delete('/cover/:filename', async (req, res) => {
    try {
      const { filename } = req.params;
      
      // 安全检查：防止路径遍历攻击
      if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        return res.status(400).json({ 
          success: false, 
          error: '无效的文件名' 
        });
      }
      
      const filePath = path.join(__dirname, '../data/uploads/covers', filename);
      
      // 检查文件是否存在
      try {
        await fs.access(filePath);
      } catch {
        return res.status(404).json({ 
          success: false, 
          error: '文件不存在' 
        });
      }
      
      // 删除文件
      await fs.unlink(filePath);
      
      res.json({ 
        success: true, 
        message: '封面删除成功' 
      });
    } catch (error) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  });

  export default router;