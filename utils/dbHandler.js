

// 数据库连接配置
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import Song from '../models/Song.js';

dotenv.config();

// 数据库连接配置
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'music_app',
    waitForConnections: true,
    connectionLimit: 10
});

// 查询所有歌曲
export async function readSongs() {
    try {
        const [rows] = await pool.query('SELECT * FROM songs ORDER BY id DESC');
        return rows.map(row => new Song(row));
    } catch (error) {
        console.error('读取失败:', error);
        return [];
    }
}

// 添加单首歌曲
export async function addSong(songData) {
    try {
        const song = new Song(songData);
        const [result] = await pool.query(
            `INSERT INTO songs (title, artist, album, genre, year, url, fileSize, format, lyric, coverUrl) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                song.title, song.artist, song.album, 
                song.genre, song.year, song.url, 
                song.fileSize, song.format, song.lyric, song.coverUrl
            ]
        );
        return { ...songData, id: result.insertId };
    } catch (error) {
        throw error;
    }
}

// 按条件查询
export async function findSongs(filter = {}) {
    try {
        let sql = 'SELECT * FROM songs WHERE 1=1';
        const params = [];
        
        if (filter.genre) {
            sql += ' AND genre = ?';
            params.push(filter.genre);
        }
        if (filter.artist) {
            sql += ' AND artist = ?';
            params.push(filter.artist);
        }
        
        sql += ' ORDER BY id DESC';
        
        const [rows] = await pool.query(sql, params);
        return rows.map(row => new Song(row));
    } catch (error) {
        console.error('查询失败:', error);
        return [];
    }
}


// 根据ID获取单首歌曲
export async function getSongById(id) {
    try {
        const [rows] = await pool.query('SELECT * FROM songs WHERE id = ?', [id]);
        if (rows.length === 0) return null;
        return new Song(rows[0]);
    } catch (error) {
        console.error('查询歌曲失败:', error);
        return null;
    }
}

// 更新歌曲
export async function updateSong(id, updates) {
    try {
        // 构建动态SQL
        const allowedFields = ['title', 'artist', 'album', 'genre', 'year', 'lyric', 'coverUrl'];
        const fields = [];
        const values = [];
        
        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                fields.push(`${field} = ?`);
                values.push(updates[field]);
            }
        }
        
        if (fields.length === 0) {
            throw new Error('没有有效的更新字段');
        }
        
        values.push(id);
        const sql = `UPDATE songs SET ${fields.join(', ')} WHERE id = ?`;
        
        const [result] = await pool.query(sql, values);
        
        if (result.affectedRows === 0) {
            return null;
        }
        
        return await getSongById(id);
    } catch (error) {
        console.error('更新歌曲失败:', error);
        throw error;
    }
}

// 删除歌曲
export async function deleteSong(id) {
    try {
        // 先获取歌曲信息用于删除物理文件
        const song = await getSongById(id);
        if (!song) {
            return null;
        }
        
        const [result] = await pool.query('DELETE FROM songs WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            return null;
        }
        
        return song; // 返回被删除的歌曲信息
    } catch (error) {
        console.error('删除歌曲失败:', error);
        throw error;
    }
}

// 搜索歌曲
export async function searchSongs(keyword) {
    try {
        keyword = keyword.toLowerCase();
        const [rows] = await pool.query(
            `SELECT * FROM songs 
             WHERE title LIKE ? OR artist LIKE ? 
             ORDER BY id DESC`,
            [`%${keyword}%`, `%${keyword}%`]
        );
        return rows.map(row => new Song(row));
    } catch (error) {
        console.error('搜索歌曲失败:', error);
        return [];
    }
}



// 获取所有歌单
export async function getAllPlaylists() {
    try {
        const [rows] = await pool.query('SELECT * FROM playlists ORDER BY id DESC');
        return rows;
    } catch (error) {
        console.error('获取歌单失败:', error);
        return [];
    }
}

// 创建歌单
export async function createPlaylist(playlistData) {
    try {
        const [result] = await pool.query(
            'INSERT INTO playlists (name, description, coverUrl) VALUES (?, ?, ?)',
            [playlistData.name, playlistData.description || '', playlistData.coverUrl || '']
        );
        return { ...playlistData, id: result.insertId };
    } catch (error) {
        throw error;
    }
}

// 获取歌单详情(包含歌曲)
export async function getPlaylistSongs(playlistId) {
    try {
        const [rows] = await pool.query(`
            SELECT s.*, ps.position, ps.addedAt
            FROM songs s
            JOIN playlist_songs ps ON s.id = ps.song_id
            WHERE ps.playlist_id = ?
            ORDER BY ps.position
        `, [playlistId]);
        return rows.map(row => new Song(row));
    } catch (error) {
        console.error('获取歌单歌曲失败:', error);
        return [];
    }
}

// 添加歌曲到歌单
export async function addSongToPlaylist(playlistId, songId) {
    try {
        // 获取当前最大位置
        const [maxPos] = await pool.query(
            'SELECT MAX(position) as maxPos FROM playlist_songs WHERE playlist_id = ?',
            [playlistId]
        );
        const position = (maxPos[0].maxPos || 0) + 1;
        
        const [result] = await pool.query(
            'INSERT INTO playlist_songs (playlist_id, song_id, position) VALUES (?, ?, ?)',
            [playlistId, songId, position]
        );
        return { success: true, id: result.insertId };
    } catch (error) {
        throw error;
    }
}

// 从歌单移除歌曲
export async function removeSongFromPlaylist(playlistId, songId) {
    try {
        const [result] = await pool.query(
            'DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?',
            [playlistId, songId]
        );
        return result.affectedRows > 0;
    } catch (error) {
        throw error;
    }
}

export { pool };