/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * /api/rag 控制器：文件上传、知识库列表、文档删除、RAG 检索问答
 * 错误码约定：4001 参数错误 | 4002 文件格式不支持 | 4003 文件为空
 *            4004 文档不存在 | 5001 大模型调用失败 | 5002 大模型响应超时 | 5003 数据库错误
 */
const fs = require('fs');
const path = require('path');

const wzxResponse = require('../utils/wzx-response');
const wzxRagService = require('../services/wzx-rag-service');
const wzxLlmService = require('../services/wzx-llm-service');
const wzxRagModel = require('../models/wzx-rag-model');

const WZX_DEFAULT_TOP_K = 3;   // 默认检索片段数
const WZX_HISTORY_LIMIT = 6;   // 携带的最近历史消息条数

// 数据库统一包装：任何数据库错误映射为 5003
function wzxWrapDb(wzxPromise) {
  return wzxPromise.catch((wzxErr) => {
    console.error('[数据库错误]', wzxErr.message);
    throw { wzxCode: 5003, message: '数据库操作失败：' + wzxErr.message };
  });
}

/**
 * POST /api/rag/upload  文件上传：解析 → 切分 → 落库
 */
const wzxUpload = async (wzxReq, wzxRes) => {
  if (!wzxReq.file) {
    return wzxResponse.wzxFail(wzxRes, 4001, '参数错误：请通过表单字段 file 上传文件');
  }
  try {
    const wzxExt = path.extname(wzxReq.file.originalname).toLowerCase();
    const wzxBuffer = fs.readFileSync(wzxReq.file.path);
    const wzxText = wzxRagService.wzxParseDocument(wzxBuffer, wzxExt);
    const wzxChunks = wzxRagService.wzxChunkText(wzxText);

    // 文档名默认取原文件名去扩展名
    const wzxDocName = path.basename(wzxReq.file.originalname, wzxExt);
    const wzxDocId = await wzxWrapDb(wzxRagModel.wzxInsertDocument({
      wzx_doc_name: wzxDocName,
      wzx_file_name: wzxReq.file.originalname,
      wzx_file_path: wzxReq.file.path,
      wzx_file_type: wzxExt.replace('.', ''),
      wzx_file_size: wzxReq.file.size,
      wzx_chunk_count: wzxChunks.length
    }));
    await wzxWrapDb(wzxRagModel.wzxInsertChunks(wzxDocId, wzxChunks));

    console.log('[上传解析完成] 文档ID：' + wzxDocId + '，切分出 ' + wzxChunks.length + ' 个分片');
    return wzxResponse.wzxOk(wzxRes, {
      wzx_doc_id: wzxDocId,
      wzx_doc_name: wzxDocName,
      wzx_file_name: wzxReq.file.originalname,
      wzx_file_size: wzxReq.file.size,
      wzx_chunk_count: wzxChunks.length
    }, '上传并解析成功');
  } catch (wzxErr) {
    console.error('[/api/rag/upload 失败]：', wzxErr.message || wzxErr);
    // 上传失败时清理落盘的临时文件
    if (wzxReq.file && wzxReq.file.path && fs.existsSync(wzxReq.file.path)) {
      fs.unlink(wzxReq.file.path, () => {});
    }
    const wzxCode = wzxErr.wzxCode || (wzxErr.message && wzxErr.message.includes('文件格式不支持') ? 4002 : 5000);
    return wzxResponse.wzxFail(wzxRes, wzxCode, wzxErr.message || '上传失败');
  }
};

/**
 * GET /api/rag/documents  知识库列表
 */
const wzxListDocuments = async (wzxReq, wzxRes) => {
  try {
    const wzxDocs = await wzxWrapDb(wzxRagModel.wzxListDocuments());
    return wzxResponse.wzxOk(wzxRes, { list: wzxDocs, total: wzxDocs.length }, '查询成功');
  } catch (wzxErr) {
    console.error('[/api/rag/documents 失败]：', wzxErr.message);
    return wzxResponse.wzxFail(wzxRes, wzxErr.wzxCode || 5000, wzxErr.message || '查询失败');
  }
};

/**
 * DELETE /api/rag/documents/:id  文档删除（连带删除分片与本地文件）
 */
const wzxDeleteDocument = async (wzxReq, wzxRes) => {
  const wzxDocId = Number(wzxReq.params.id);
  if (!Number.isInteger(wzxDocId) || wzxDocId <= 0) {
    return wzxResponse.wzxFail(wzxRes, 4001, '参数错误：文档ID必须为正整数');
  }
  try {
    const wzxDoc = await wzxWrapDb(wzxRagModel.wzxFindDocument(wzxDocId));
    if (!wzxDoc) {
      return wzxResponse.wzxFail(wzxRes, 4004, '文档不存在：ID=' + wzxDocId);
    }
    await wzxWrapDb(wzxRagModel.wzxDeleteChunksByDoc(wzxDocId));
    await wzxWrapDb(wzxRagModel.wzxDeleteDocument(wzxDocId));
    // 删除本地存储文件（失败不影响响应）
    if (wzxDoc.wzx_file_path && fs.existsSync(wzxDoc.wzx_file_path)) {
      fs.unlink(wzxDoc.wzx_file_path, () => {});
    }
    console.log('[文档删除] ID：' + wzxDocId + '，名称：' + wzxDoc.wzx_doc_name);
    return wzxResponse.wzxOk(wzxRes, { wzx_doc_id: wzxDocId }, '删除成功');
  } catch (wzxErr) {
    console.error('[/api/rag/documents/:id 失败]：', wzxErr.message);
    return wzxResponse.wzxFail(wzxRes, wzxErr.wzxCode || 5000, wzxErr.message || '删除失败');
  }
};

/**
 * POST /api/rag/chat  RAG 检索问答：模拟 Top-K 检索 → 拼装 system 提示词 → 调用大模型 → 消息落库
 * 请求体：{ question: "问题", session_id?: 会话ID(不传则新建), top_k?: 检索片段数 }
 */
const wzxRagChat = async (wzxReq, wzxRes) => {
  const { question, session_id, top_k } = wzxReq.body || {};
  if (!question || typeof question !== 'string' || !question.trim()) {
    return wzxResponse.wzxFail(wzxRes, 4001, '参数错误：question 不能为空');
  }

  try {
    // 1. 会话处理：传入 session_id 则复用，否则新建
    let wzxSessionId = Number(session_id) || null;
    if (wzxSessionId) {
      const wzxSession = await wzxWrapDb(wzxRagModel.wzxFindSession(wzxSessionId));
      if (!wzxSession) {
        return wzxResponse.wzxFail(wzxRes, 4004, '会话不存在：ID=' + wzxSessionId);
      }
    } else {
      wzxSessionId = await wzxWrapDb(wzxRagModel.wzxCreateSession('RAG问答-' + new Date().toLocaleString('zh-CN')));
    }

    // 2. 模拟 Top-K 片段检索（关键词打分）
    const wzxTopK = Number(top_k) || WZX_DEFAULT_TOP_K;
    const wzxAllChunks = await wzxWrapDb(wzxRagModel.wzxListAllChunks());
    const wzxHitChunks = wzxRagService.wzxSearchChunks(wzxAllChunks, question, wzxTopK);
    console.log('[Top-K 检索] 命中片段数：' + wzxHitChunks.length + '，得分：'
      + wzxHitChunks.map((w) => w.wzx_chunk_id + '#' + w.wzx_score).join(', '));

    // 3. 拼装 messages：system 提示词（约束基于知识库作答）+ 最近历史 + 当前问题
    const wzxSystemPrompt = wzxRagService.wzxBuildSystemPrompt(wzxHitChunks);
    const wzxHistoryRows = await wzxWrapDb(wzxRagModel.wzxRecentMessages(wzxSessionId, WZX_HISTORY_LIMIT));
    // 数据库字段 wzx_role/wzx_content 映射为大模型协议的 role/content
    const wzxHistory = wzxHistoryRows.map((wzxRow) => ({
      role: wzxRow.wzx_role,
      content: wzxRow.wzx_content
    }));
    const wzxMessages = [
      { role: 'system', content: wzxSystemPrompt },
      ...wzxHistory,
      { role: 'user', content: question }
    ];

    // 4. 调用大模型生成回答
    const wzxResult = await wzxLlmService.wzxCallLlm(wzxMessages);

    // 5. 本轮问答消息落库
    await wzxWrapDb(wzxRagModel.wzxInsertMessage(wzxSessionId, 'user', question));
    await wzxWrapDb(wzxRagModel.wzxInsertMessage(wzxSessionId, 'assistant', wzxResult.content));

    return wzxResponse.wzxOk(wzxRes, {
      wzx_session_id: wzxSessionId,
      wzx_answer: wzxResult.content,
      wzx_sources: wzxHitChunks.map((w) => ({
        wzx_chunk_id: w.wzx_chunk_id,
        wzx_doc_id: w.wzx_doc_id,
        wzx_doc_name: w.wzx_doc_name,
        wzx_score: w.wzx_score
      })),
      wzx_hit_count: wzxHitChunks.length
    }, '检索问答成功');
  } catch (wzxErr) {
    console.error('[/api/rag/chat 失败]：', wzxErr.message);
    return wzxResponse.wzxFail(wzxRes, wzxErr.wzxCode || 5001, wzxErr.message || '检索问答失败');
  }
};

module.exports = { wzxUpload, wzxListDocuments, wzxDeleteDocument, wzxRagChat };
