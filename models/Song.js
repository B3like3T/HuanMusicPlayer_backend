class Song {
  constructor(data = {}) {
      this.id = data.id || null;
      this.title = data.title || '';
      this.artist = data.artist || '未知艺术家';
      this.album = data.album || '';
      this.genre = data.genre || '';
      this.year = data.year || null;
      this.url = data.url ||  data.src || '';
      this.fileSize = data.fileSize || 0;
      this.format = data.format || '';
      this.lyric = data.lyric || '';
      this.coverUrl = data.coverUrl ||  '';
      this.createdAt = data.createdAt || data.uploadTime || new Date().toISOString();
  }
}

export default Song;