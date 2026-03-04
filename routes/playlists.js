import express from 'express';
const router = express.Router();

// 获取所有歌单
router.get('/', (req, res) => {
  res.json({ 
    success: true, 
    data: [
      { id: 1, name: '我喜欢的音乐', songCount: 0 },
      { id: 2, name: '最近播放', songCount: 0 }
    ] 
  });
});

// 获取单个歌单
router.get('/:id', (req, res) => {
  res.json({ success: true, data: { id: req.params.id, name: '歌单', songs: [] } });
});

// 创建歌单
router.post('/', (req, res) => {
  res.json({ success: true, data: { id: Date.now(), ...req.body } });
});

// 更新歌单
router.put('/:id', (req, res) => {
  res.json({ success: true, data: { id: req.params.id, ...req.body } });
});

// 删除歌单
router.delete('/:id', (req, res) => {
  res.json({ success: true, message: '删除成功' });
});

// ✅ 关键：添加默认导出
export default router;