/**
 * 姓名：王治贤 | 学号：24002120606 | 时间：2026-11-29 | 大模型：GLM-5.3-Flash
 * RAG 服务：文档解析切分、模拟 Top-K 片段检索（关键词打分）、system 提示词拼装
 */
// 中文停用词与常见虚词，用于关键词提取
const WZX_STOP_WORDS = new Set(['的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都',
  '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好',
  '这', '那', '吗', '呢', '吧', '啊', '什么', '怎么', '怎样', '如何', '请问', '请', '告诉',
  '关于', '可以', '能不能', '是否', '还是', '以及', '或者', '并且']);

const WZX_CHUNK_SIZE = 200;   // 单个分片目标长度（字符）
const WZX_CHUNK_OVERLAP = 30; // 相邻分片重叠长度，避免语义截断

/**
 * 文档解析：将上传文件的 Buffer 解析为纯文本
 * 支持 .txt / .md（UTF-8）；其余格式抛出 { wzxCode: 4002 }
 */
function wzxParseDocument(wzxBuffer, wzxExt) {
  if (!['.txt', '.md'].includes(wzxExt)) {
    throw { wzxCode: 4002, message: '文件格式不支持：仅支持 .txt / .md 文本文件' };
  }
  const wzxText = wzxBuffer.toString('utf-8');
  if (!wzxText.trim()) {
    throw { wzxCode: 4003, message: '文件内容为空，无法解析' };
  }
  return wzxText;
}

/**
 * 文档切分：按段落聚合为固定长度的分片（带重叠），返回分片文本数组
 */
function wzxChunkText(wzxText) {
  // 按空行/换行切出段落，清理空白
  const wzxParas = wzxText.split(/\r?\n\s*\r?\n|\r?\n/).map((s) => s.trim()).filter(Boolean);
  const wzxChunks = [];
  let wzxCur = '';

  for (const wzxPara of wzxParas) {
    if ((wzxCur + '\n' + wzxPara).length <= WZX_CHUNK_SIZE) {
      wzxCur = wzxCur ? wzxCur + '\n' + wzxPara : wzxPara;
    } else {
      if (wzxCur) wzxChunks.push(wzxCur);
      // 超长段落本身按 WZX_CHUNK_SIZE 硬切，带重叠
      if (wzxPara.length > WZX_CHUNK_SIZE) {
        for (let i = 0; i < wzxPara.length; i += WZX_CHUNK_SIZE - WZX_CHUNK_OVERLAP) {
          wzxChunks.push(wzxPara.slice(i, i + WZX_CHUNK_SIZE));
        }
        wzxCur = '';
      } else {
        wzxCur = wzxPara;
      }
    }
  }
  if (wzxCur) wzxChunks.push(wzxCur);
  return wzxChunks;
}

/**
 * 关键词提取：中文不按空格分词，改用 2~4 字 n-gram 滑窗提取词元，
 * 过滤停用词与标点，保证"云音会员多少钱"这类整句也能命中知识库片段
 */
function wzxExtractKeywords(wzxQuestion) {
  // 去除标点、空白与数字，得到连续文本
  const wzxClean = wzxQuestion.replace(/[，。！？、；：""''（）【】\s\dA-Za-z]+/g, '');
  const wzxGrams = new Set();
  for (let wzxLen = 2; wzxLen <= 4; wzxLen++) {
    for (let wzxI = 0; wzxI + wzxLen <= wzxClean.length; wzxI++) {
      const wzxGram = wzxClean.slice(wzxI, wzxI + wzxLen);
      if (!WZX_STOP_WORDS.has(wzxGram)) {
        wzxGrams.add(wzxGram);
      }
    }
  }
  return Array.from(wzxGrams);
}

/**
 * 模拟 Top-K 检索：关键词在分片正文与文档标题中的出现次数作为相关性得分
 * @param {Array<{wzx_chunk_id, wzx_content, wzx_doc_id, wzx_doc_name}>} wzxRows 数据库分片记录
 * @param {string} wzxQuestion 用户问题
 * @param {number} wzxTopK
 * @returns {Array<{wzx_chunk_id, wzx_doc_id, wzx_doc_name, wzx_content, wzx_score}>}
 */
function wzxSearchChunks(wzxRows, wzxQuestion, wzxTopK) {
  const wzxKeywords = wzxExtractKeywords(wzxQuestion);
  const wzxScored = wzxRows.map((wzxRow) => {
    let wzxScore = 0;
    for (const wzxKw of wzxKeywords) {
      // 正文命中一次 +1
      wzxScore += wzxRow.wzx_content.split(wzxKw).length - 1;
      // 文档名命中权重更高 +2
      if (wzxRow.wzx_doc_name && wzxRow.wzx_doc_name.includes(wzxKw)) wzxScore += 2;
    }
    return {
      wzx_chunk_id: wzxRow.wzx_chunk_id,
      wzx_doc_id: wzxRow.wzx_doc_id,
      wzx_doc_name: wzxRow.wzx_doc_name,
      wzx_content: wzxRow.wzx_content,
      wzx_score: wzxScore
    };
  }).filter((w) => w.wzx_score > 0)
    .sort((a, b) => b.wzx_score - a.wzx_score)
    .slice(0, wzxTopK);
  return wzxScored;
}

/**
 * 拼装 system 提示词：约束模型仅基于知识库片段作答，并标注引用来源
 */
function wzxBuildSystemPrompt(wzxChunks) {
  if (!wzxChunks.length) {
    return '你是"云音"在线音乐平台的智能客服。知识库中暂无可用资料：若用户问题与平台业务相关，请明确说明"知识库中暂未收录该问题的资料"，并引导用户联系人工客服；禁止编造答案。回答保持简洁、友好，使用中文。';
  }
  const wzxContext = wzxChunks
    .map((wzxChunk, wzxIdx) =>
      '[片段' + (wzxIdx + 1) + '｜来源文档：' + wzxChunk.wzx_doc_name + '｜片段ID：' + wzxChunk.wzx_chunk_id + ']\n' +
      wzxChunk.wzx_content)
    .join('\n\n');
  return '你是"云音"在线音乐平台的智能客服，请严格基于下面提供的知识库片段回答用户问题。\n' +
    '要求：\n' +
    '1. 只使用知识库片段中的信息作答，禁止编造、禁止使用片段以外的知识；\n' +
    '2. 若片段不足以回答，请明确回答"知识库中暂未收录该问题的资料"，并建议联系人工客服；\n' +
    '3. 回答末尾用【引用来源：片段N】标注所使用的片段编号；\n' +
    '4. 使用中文，语气友好简洁，分点说明。\n\n' +
    '===== 知识库片段开始 =====\n' + wzxContext + '\n===== 知识库片段结束 =====';
}

module.exports = {
  wzxParseDocument,
  wzxChunkText,
  wzxExtractKeywords,
  wzxSearchChunks,
  wzxBuildSystemPrompt
};
