  // controllers/songController.js
  //歌曲控制器
      //先导入读写歌曲数据的函数 readSongs, writeSongs
      import { 
        readSongs, 
        getSongById as dbGetSongById,
        searchSongs as dbSearchSongs,
        deleteSong as dbDeleteSong,
        updateSong as dbUpdateSong
    } from '../utils/dbHandler.js';
    import Song from '../models/Song.js';
    //import { deleteAudioFile, deleteCoverFile } from '../utils/fileHandler.js';

  // 获取所有歌曲
  export async function getAllSongs(req, res) {
    try {
      const songs = await readSongs();//获得所有歌曲，都是Song的实例
      res.json({ success: true, data: songs });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // 根据ID获取单首歌曲
  export async function getSongById(req, res) {
    try {
      const { id } = req.params;//req.params从中匹配出id这个变量，并且赋给同名变量
      const song = await dbGetSongById(id);

      if (!song) {
        return res.status(404).json({ success: false, error: '歌曲不存在' });
      }

      res.json({ success: true, data: song });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // 搜索歌曲
  export async function searchSongs(req, res) {
    try {
      const keyword = req.params.keyword;

      const results = await dbSearchSongs(keyword);

      res.json({ success: true, data: results });
      //'{"success":true,"data":[...]}'  // JSON字符串
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // 删除歌曲
  export async function deleteSong(req, res) {
    try {
      const { id } = req.params;
      // 从数据库删除
      const deletedSong = await dbDeleteSong(id);
      if (!deletedSong) {
        return res.status(404).json({ success: false, error: '歌曲不存在' });
    }
       // 清理关联的物理文件
       const audioDeleted = await deleteAudioFile(deletedSong.url);
       const coverDeleted = await deleteCoverFile(deletedSong.coverUrl);

       console.log(`删除歌曲 ${deletedSong.title}:`, {
        audioDeleted,
        coverDeleted
    });

    res.json({
        success: true,
        data: deletedSong,
        cleanup: {
            audioDeleted,
            coverDeleted
        }
      });
  } catch (error) {
      res.status(500).json({ success: false, error: error.message });
  }
  }

  // 更新歌曲
  export async function updateSong(req, res) {
    try {
      const { id } = req.params;  //解析出来的歌曲id
      const updates = req.body;   //解析出来的欲更新字段

      // 字段映射: cover → coverUrl
      const dbUpdates = { ...updates };
      if (updates.cover !== undefined) {
          dbUpdates.coverUrl = updates.cover;
          delete dbUpdates.cover;
      }
      const updatedSong = await dbUpdateSong(id, dbUpdates);

        if (!updatedSong) {
            return res.status(404).json({ success: false, error: '歌曲不存在' });
        }

        res.json({ success: true, data: updatedSong });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
}
