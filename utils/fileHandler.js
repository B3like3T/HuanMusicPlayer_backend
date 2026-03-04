  // utils/fileHandler.js
  import { promises as fs } from 'fs';
  import path from 'path';
  import { fileURLToPath } from 'url';

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  const DATA_FILE = path.join(__dirname, '../data/songs.json');

  // 读取歌曲数据
  export async function readSongs() {
    try {
      const data = await fs.readFile(DATA_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      // 文件不存在时返回空数组
      return [];
    }
  }

  // 写入歌曲数据
  export async function writeSongs(songs) {
    await fs.writeFile(DATA_FILE, JSON.stringify(songs, null, 2));
  }

  // 获取音频文件信息
  export async function getAudioInfo(filePath) {//暂时没用过

    // 这里可以用 ffprobe 获取音频时长等信息
    // 暂时返回模拟数据
    return {
      duration: 180,
      format: 'mp3'
    };
  }



  // ==================== 文件删除工具函数 ====================

  /**
   * 删除物理文件
   * @param {string} filePath - 文件路径
   */
  export async function deleteFile(filePath) {
    try {
      // 安全检查：防止路径遍历
      if (filePath.includes('..')) {
        throw new Error('非法路径');
      }

      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error('删除文件失败:', error);
      return false;
    }
  }

  /**
   * 删除歌曲关联的音频文件
   * @param {string} src - 音频文件路径
   */
  export async function deleteAudioFile(src) {
    if (!src) return false;

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, '../data', src);

    return await deleteFile(filePath);
  }

  /**
   * 删除歌曲关联的封面图片
   * @param {string} coverUrl - 封面URL
   */
  export async function deleteCoverFile(coverUrl) {
    if (!coverUrl) return false;

    // 不删除默认封面
    if (coverUrl.includes('default-cover.jpg')) {
      return false;
    }

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const filePath = path.join(__dirname, '../data', coverUrl);

    return await deleteFile(filePath);
  }

  /**
   * 清理歌曲关联的所有文件
   * @param {Object} song - 歌曲对象
   */
  export async function cleanupSongFiles(song) {
    const results = {
      audioDeleted: false,
      coverDeleted: false
    };

    // 删除音频文件
    if (song.src) {
      results.audioDeleted = await deleteAudioFile(song.src);
    }

    // 删除封面图片
    if (song.cover) {
      results.coverDeleted = await deleteCoverFile(song.cover);
    }

    return results;
  }
