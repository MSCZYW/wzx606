/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * MySQL 连接池：凭据读取自 backend/.env（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME）
 */
const mysql = require('mysql2/promise');

const wzxPool = mysql.createPool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST || '127.0.0.1',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4_general_ci'
});

module.exports = wzxPool;
