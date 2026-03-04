import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 加载.env文件
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function migrate() {
    let pool;
    try {
        console.log('开始迁移数据...');
        console.log('使用数据库:', process.env.DB_NAME);

        // 创建连接池
        pool = await mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        // 测试连接
        const connection = await pool.getConnection();
        console.log('✅ 数据库连接成功');
        connection.release();

        // 读取JSON文件
        const jsonPath = path.join(__dirname, '..', 'data', 'songs.json');
        console.log('读取文件:', jsonPath);
        
        const data = await fs.readFile(jsonPath, 'utf8');
        const songs = JSON.parse(data);
        
        console.log(`找到 ${songs.length} 首歌曲`);

        // 清空现有数据
        await pool.query('TRUNCATE TABLE songs');
        console.log('已清空songs表');

        // 插入数据
        for (const song of songs) {
            // 从JSON字段映射到数据库字段
            const {
                title,
                artist,
                album = '',
                src,           // JSON中是src，对应数据库的url
                cover,         // 对应数据库的coverUrl
                lyric = '',
                duration = 0,
                fileSize = 0,
                format = 'mp3',
                uploadTime
            } = song;

            // 确保必要字段有值
            if (!title || !artist || !src) {
                console.warn(`跳过无效歌曲: ${title || '无标题'}`);
                continue;
            }

            // 提取年份（如果有uploadTime）
            let year = new Date().getFullYear();
            if (uploadTime) {
                year = new Date(uploadTime).getFullYear();
            }

            // 从专辑名或歌曲名推断风格（可选）
            const genre = '流行'; // 默认风格

            try {
                const [result] = await pool.query(
                    `INSERT INTO songs 
                    (title, artist, album, genre, year, url, fileSize, format, lyric, coverUrl) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [
                        title,
                        artist,
                        album || null,
                        genre,
                        year,
                        src,                    // src 映射到 url
                        fileSize || duration,    // 如果有fileSize就用，否则用duration
                        format,
                        lyric || '',
                        cover || null            // cover 映射到 coverUrl
                    ]
                );
                
                console.log(`✅ 已导入: ${title} - ${artist}`);

            } catch (insertError) {
                console.error(`❌ 导入失败: ${title}`, insertError.message);
                console.error('错误数据:', {
                    title,
                    artist,
                    src: src ? '有' : '无',
                    cover: cover ? '有' : '无'
                });
            }
        }

        // 验证导入的数据
        const [count] = await pool.query('SELECT COUNT(*) as total FROM songs');
        const [sample] = await pool.query('SELECT id, title, artist, url, coverUrl FROM songs LIMIT 3');
        
        console.log(`\n🎉 迁移完成！当前songs表中共有 ${count[0].total} 条记录`);
        console.log('\n示例数据:');
        console.table(sample);

    } catch (error) {
        console.error('❌ 迁移失败:', error);
    } finally {
        if (pool) {
            await pool.end();
        }
    }
}

// 执行迁移
migrate();