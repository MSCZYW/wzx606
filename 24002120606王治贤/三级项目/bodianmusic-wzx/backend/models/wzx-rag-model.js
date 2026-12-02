/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * RAG 数据模型：知识库文档表、文档分片表、会话表、消息表的数据库访问
 */
const wzxPool = require('../config/wzx-db');

// ===== 知识库文档表 wzx_kb_documents =====
async function wzxInsertDocument(wzxDoc) {
  const [wzxResult] = await wzxPool.execute(
    'INSERT INTO wzx_kb_documents (wzx_doc_name, wzx_file_name, wzx_file_path, wzx_file_type, wzx_file_size, wzx_chunk_count, wzx_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [wzxDoc.wzx_doc_name, wzxDoc.wzx_file_name, wzxDoc.wzx_file_path, wzxDoc.wzx_file_type,
      wzxDoc.wzx_file_size, wzxDoc.wzx_chunk_count, wzxDoc.wzx_status || '已解析']
  );
  return wzxResult.insertId;
}

async function wzxListDocuments() {
  const [wzxRows] = await wzxPool.execute(
    'SELECT wzx_doc_id, wzx_doc_name, wzx_file_name, wzx_file_type, wzx_file_size, wzx_chunk_count, wzx_status, wzx_created_at FROM wzx_kb_documents ORDER BY wzx_doc_id DESC'
  );
  return wzxRows;
}

async function wzxFindDocument(wzxDocId) {
  const [wzxRows] = await wzxPool.execute(
    'SELECT wzx_doc_id, wzx_doc_name, wzx_file_path FROM wzx_kb_documents WHERE wzx_doc_id = ?',
    [wzxDocId]
  );
  return wzxRows[0] || null;
}

async function wzxDeleteDocument(wzxDocId) {
  await wzxPool.execute('DELETE FROM wzx_kb_documents WHERE wzx_doc_id = ?', [wzxDocId]);
}

// ===== 文档分片表 wzx_kb_chunks =====
async function wzxInsertChunks(wzxDocId, wzxChunks) {
  if (!wzxChunks.length) return;
  const wzxPlaceholders = wzxChunks.map(() => '(?, ?, ?)').join(', ');
  const wzxValues = [];
  wzxChunks.forEach((wzxContent, wzxIdx) => {
    wzxValues.push(wzxDocId, wzxIdx + 1, wzxContent);
  });
  await wzxPool.execute(
    'INSERT INTO wzx_kb_chunks (wzx_doc_id, wzx_chunk_index, wzx_content) VALUES ' + wzxPlaceholders,
    wzxValues
  );
}

async function wzxDeleteChunksByDoc(wzxDocId) {
  await wzxPool.execute('DELETE FROM wzx_kb_chunks WHERE wzx_doc_id = ?', [wzxDocId]);
}

// 查询全部分片（联表取文档名，供模拟检索打分）
async function wzxListAllChunks() {
  const [wzxRows] = await wzxPool.execute(
    'SELECT c.wzx_chunk_id, c.wzx_doc_id, c.wzx_content, d.wzx_doc_name FROM wzx_kb_chunks c JOIN wzx_kb_documents d ON c.wzx_doc_id = d.wzx_doc_id ORDER BY c.wzx_chunk_id'
  );
  return wzxRows;
}

// ===== 会话表 wzx_sessions =====
async function wzxCreateSession(wzxSessionName) {
  const [wzxResult] = await wzxPool.execute(
    'INSERT INTO wzx_sessions (wzx_session_name) VALUES (?)',
    [wzxSessionName]
  );
  return wzxResult.insertId;
}

async function wzxFindSession(wzxSessionId) {
  const [wzxRows] = await wzxPool.execute(
    'SELECT wzx_session_id, wzx_session_name FROM wzx_sessions WHERE wzx_session_id = ?',
    [wzxSessionId]
  );
  return wzxRows[0] || null;
}

// ===== 消息表 wzx_messages =====
async function wzxInsertMessage(wzxSessionId, wzxRole, wzxContent) {
  const [wzxResult] = await wzxPool.execute(
    'INSERT INTO wzx_messages (wzx_session_id, wzx_role, wzx_content) VALUES (?, ?, ?)',
    [wzxSessionId, wzxRole, wzxContent]
  );
  return wzxResult.insertId;
}

// 取某会话最近 wzxLimit 条消息（按时间正序返回，供上下文拼接）
async function wzxRecentMessages(wzxSessionId, wzxLimit) {
  const [wzxRows] = await wzxPool.execute(
    'SELECT wzx_role, wzx_content FROM (SELECT wzx_message_id, wzx_role, wzx_content FROM wzx_messages WHERE wzx_session_id = ? ORDER BY wzx_message_id DESC LIMIT ?) t ORDER BY wzx_message_id',
    [wzxSessionId, String(wzxLimit)]
  );
  return wzxRows;
}

module.exports = {
  wzxInsertDocument,
  wzxListDocuments,
  wzxFindDocument,
  wzxDeleteDocument,
  wzxInsertChunks,
  wzxDeleteChunksByDoc,
  wzxListAllChunks,
  wzxCreateSession,
  wzxFindSession,
  wzxInsertMessage,
  wzxRecentMessages
};
