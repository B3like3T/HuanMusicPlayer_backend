// routes/songs.js
import express from 'express';
import * as songController from '../controllers/songController.js';

// 创建一个路由实例，这个对象用来定义一组相关的路由规则
const router = express.Router();

// ============ 1. 最具体的路由（有固定前缀）============
// 搜索歌曲 - 最具体，因为有 '/search' 固定前缀
router.get('/search/:keyword', songController.searchSongs);
// 当 GET 请求访问 /api/songs/search/稻香 时，执行 songController.searchSongs
// 稻香 会被作为 keyword 传入

// ============ 2. 单个资源的操作（有动态参数 :id）============
// 获取单首歌曲
router.get('/:id', songController.getSongById);
// 当 GET 请求访问 /api/songs/123 时，执行 songController.getSongById
// :id 是动态参数，123 会被作为 id 传入

// 更新歌曲信息（歌词、艺术家等）
router.put('/:id', songController.updateSong);
// 当 PUT 请求访问 /api/songs/123 时，执行 songController.updateSong

// 删除歌曲
router.delete('/:id', songController.deleteSong);
// 当 DELETE 请求访问 /api/songs/123 时，执行 songController.deleteSong

// ============ 3. 最通用的路由（根路径）============
// 获取所有歌曲 - 最通用，放在最后
router.get('/', songController.getAllSongs);
// 当 GET 请求访问 /api/songs/ 时，执行 songController.getAllSongs 函数

export default router;